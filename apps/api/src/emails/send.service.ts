import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { prisma } from '@mailsphere/database';
import { SmtpService } from '@mailsphere/email-protocols';
import { composeEmailSchema, UNDO_SEND_WINDOW_MS } from '@mailsphere/shared';
import type { ComposeEmailInput } from '@mailsphere/shared';
import { v4 as uuidv4 } from 'uuid';
import { decrypt } from '../common/utils/encryption.util';
import { SearchService } from '../search/search.service';
import { RulesService } from '../rules/rules.service';
import { EmailGateway } from '../websocket/email.gateway';

@Injectable()
export class SendService {
  private readonly logger = new Logger(SendService.name);
  private readonly pendingSends = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly config: ConfigService,
    private readonly searchService: SearchService,
    private readonly rulesService: RulesService,
    private readonly emailGateway: EmailGateway,
  ) {}

  async send(userId: string, input: ComposeEmailInput, draftMessageId?: string) {
    const parsed = composeEmailSchema.parse(input);
    const account = await prisma.emailAccount.findFirst({
      where: { userId, isPrimary: true },
    });
    if (!account) throw new NotFoundException('No email account found');

    const sentFolder = await prisma.folder.findFirst({
      where: { emailAccountId: account.id, type: 'SENT' },
    });

    const undoToken = uuidv4();
    const undoExpiresAt = new Date(Date.now() + UNDO_SEND_WINDOW_MS);
    const snippet = this.buildSnippet(parsed.bodyText || parsed.bodyHtml);

    let threadId: string;
    if (draftMessageId) {
      const draft = await prisma.emailMessage.findFirst({
        where: { id: draftMessageId, isDraft: true, thread: { emailAccountId: account.id } },
      });
      if (!draft) throw new NotFoundException('Draft not found');
      threadId = draft.threadId;
      await prisma.emailRecipient.deleteMany({ where: { messageId: draftMessageId } });
      await prisma.emailMessage.update({
        where: { id: draftMessageId },
        data: {
          status: 'QUEUED',
          isDraft: false,
          folderId: sentFolder?.id,
          subject: parsed.subject,
          bodyHtml: parsed.bodyHtml,
          bodyText: parsed.bodyText,
          snippet,
          undoToken,
          undoExpiresAt,
          recipients: {
            create: [
              ...parsed.to.map((r) => ({ type: 'TO' as const, address: r.address, name: r.name })),
              ...(parsed.cc || []).map((r) => ({ type: 'CC' as const, address: r.address, name: r.name })),
              ...(parsed.bcc || []).map((r) => ({ type: 'BCC' as const, address: r.address, name: r.name })),
            ],
          },
        },
      });
    } else {
      const thread = await prisma.emailThread.create({
        data: {
          emailAccountId: account.id,
          subject: parsed.subject,
          snippet,
          participants: [account.email, ...parsed.to.map((r) => r.address)],
          lastMessageAt: new Date(),
          messageCount: 1,
        },
      });
      threadId = thread.id;
      await prisma.emailMessage.create({
        data: {
          threadId,
          folderId: sentFolder?.id,
          direction: 'OUTBOUND',
          status: 'QUEUED',
          fromAddress: account.email,
          fromName: account.displayName,
          subject: parsed.subject,
          bodyHtml: parsed.bodyHtml,
          bodyText: parsed.bodyText,
          snippet,
          undoToken,
          undoExpiresAt,
          priority: parsed.priority || 'NORMAL',
          recipients: {
            create: [
              ...parsed.to.map((r) => ({ type: 'TO' as const, address: r.address, name: r.name })),
              ...(parsed.cc || []).map((r) => ({ type: 'CC' as const, address: r.address, name: r.name })),
              ...(parsed.bcc || []).map((r) => ({ type: 'BCC' as const, address: r.address, name: r.name })),
            ],
          },
        },
      });
    }

    const message = await prisma.emailMessage.findFirst({
      where: { threadId, undoToken },
      include: { recipients: true },
    });
    if (!message) throw new NotFoundException('Message not found');

    const timeout = setTimeout(() => {
      this.executeSend(account.id, message.id, userId).catch((err) =>
        this.logger.error(`Failed to send message ${message.id}`, err),
      );
      this.pendingSends.delete(undoToken);
    }, UNDO_SEND_WINDOW_MS);

    this.pendingSends.set(undoToken, timeout);

    return {
      messageId: message.id,
      undoToken,
      undoExpiresAt,
    };
  }

  async undoSend(userId: string, undoToken: string) {
    const message = await prisma.emailMessage.findFirst({
      where: { undoToken, status: 'QUEUED' },
      include: { thread: { include: { emailAccount: true } } },
    });
    if (!message) throw new NotFoundException('Message not found or already sent');
    if (message.thread.emailAccount.userId !== userId) {
      throw new BadRequestException('Not authorized');
    }
    if (message.undoExpiresAt && message.undoExpiresAt < new Date()) {
      throw new BadRequestException('Undo window has expired');
    }

    const timeout = this.pendingSends.get(undoToken);
    if (timeout) {
      clearTimeout(timeout);
      this.pendingSends.delete(undoToken);
    }

    const draftsFolder = await prisma.folder.findFirst({
      where: { emailAccountId: message.thread.emailAccountId, type: 'DRAFTS' },
    });

    await prisma.emailMessage.update({
      where: { id: message.id },
      data: {
        status: 'DRAFT',
        isDraft: true,
        folderId: draftsFolder?.id,
        undoToken: null,
        undoExpiresAt: null,
      },
    });

    return { success: true };
  }

  private async executeSend(accountId: string, messageId: string, userId: string) {
    const account = await prisma.emailAccount.findUnique({ where: { id: accountId } });
    const message = await prisma.emailMessage.findUnique({
      where: { id: messageId },
      include: { recipients: true },
    });
    if (!account || !message || message.status !== 'QUEUED') return;

    await prisma.emailMessage.update({
      where: { id: messageId },
      data: { status: 'SENDING' },
    });

    try {
      const smtp = new SmtpService();
      const credentials = this.getCredentials(account);
      await smtp.connect({
        host: account.smtpHost || this.config.get<string>('smtp.host')!,
        port: account.smtpPort || this.config.get<number>('smtp.port')!,
        secure: account.smtpSecure,
        credentials,
      });

      const result = await smtp.send({
        from: { address: account.email, name: account.displayName || undefined },
        to: message.recipients.filter((r) => r.type === 'TO').map((r) => ({ address: r.address, name: r.name || undefined })),
        cc: message.recipients.filter((r) => r.type === 'CC').map((r) => ({ address: r.address, name: r.name || undefined })),
        bcc: message.recipients.filter((r) => r.type === 'BCC').map((r) => ({ address: r.address, name: r.name || undefined })),
        subject: message.subject,
        bodyHtml: message.bodyHtml || '',
        bodyText: message.bodyText || undefined,
        inReplyTo: message.inReplyTo || undefined,
        references: message.references,
      });

      smtp.disconnect();

      const updated = await prisma.emailMessage.update({
        where: { id: messageId },
        data: {
          status: 'SENT',
          messageId: result.messageId,
          sentAt: new Date(),
          undoToken: null,
          undoExpiresAt: null,
        },
        include: { thread: true, recipients: true },
      });

      await prisma.emailThread.update({
        where: { id: message.threadId },
        data: { lastMessageAt: new Date() },
      });

      await this.searchService.indexMessage(updated);
      await this.rulesService.evaluateOnSend(userId, updated);
      this.emailGateway.emitThreadUpdated(userId, updated.threadId);
    } catch (error) {
      await prisma.emailMessage.update({
        where: { id: messageId },
        data: { status: 'FAILED' },
      });
      throw error;
    }
  }

  private getCredentials(account: { email: string; credentialsEnc: string | null }) {
    if (!account.credentialsEnc) {
      return { email: account.email };
    }
    const key = this.config.get<string>('encryption.key')!;
    const decrypted = decrypt(account.credentialsEnc, key);
    const creds = JSON.parse(decrypted) as { password?: string };
    return { email: account.email, password: creds.password };
  }

  private buildSnippet(body: string): string {
    const text = body.replace(/<[^>]+>/g, '').trim();
    return text.slice(0, 200);
  }
}
