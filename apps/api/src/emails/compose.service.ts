import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@mailsphere/database';
import { composeEmailSchema } from '@mailsphere/shared';
import type { ComposeEmailInput } from '@mailsphere/shared';

@Injectable()
export class ComposeService {
  async saveDraft(userId: string, input: ComposeEmailInput, messageId?: string) {
    const account = await this.getPrimaryAccount(userId);
    const draftsFolder = await prisma.folder.findFirst({
      where: { emailAccountId: account.id, type: 'DRAFTS' },
    });

    const parsed = composeEmailSchema.parse(input);
    const snippet = this.buildSnippet(parsed.bodyText || parsed.bodyHtml);

    if (messageId) {
      const existing = await prisma.emailMessage.findFirst({
        where: { id: messageId, thread: { emailAccountId: account.id } },
      });
      if (!existing) throw new NotFoundException('Draft not found');

      await prisma.emailRecipient.deleteMany({ where: { messageId } });
      return this.updateDraftMessage(messageId, parsed, draftsFolder?.id, snippet);
    }

    const thread = await prisma.emailThread.create({
      data: {
        emailAccountId: account.id,
        subject: parsed.subject,
        snippet,
        participants: parsed.to.map((r) => r.address),
        lastMessageAt: new Date(),
        messageCount: 1,
      },
    });

    return prisma.emailMessage.create({
      data: {
        threadId: thread.id,
        folderId: draftsFolder?.id,
        direction: 'OUTBOUND',
        status: 'DRAFT',
        fromAddress: account.email,
        fromName: account.displayName,
        subject: parsed.subject,
        bodyHtml: parsed.bodyHtml,
        bodyText: parsed.bodyText,
        snippet,
        isDraft: true,
        priority: parsed.priority || 'NORMAL',
        scheduledAt: parsed.scheduledAt ? new Date(parsed.scheduledAt) : undefined,
        recipients: {
          create: [
            ...parsed.to.map((r) => ({ type: 'TO' as const, address: r.address, name: r.name })),
            ...(parsed.cc || []).map((r) => ({ type: 'CC' as const, address: r.address, name: r.name })),
            ...(parsed.bcc || []).map((r) => ({ type: 'BCC' as const, address: r.address, name: r.name })),
          ],
        },
      },
      include: { recipients: true },
    });
  }

  private async updateDraftMessage(
    messageId: string,
    parsed: ComposeEmailInput,
    folderId: string | undefined,
    snippet: string,
  ) {
    return prisma.emailMessage.update({
      where: { id: messageId },
      data: {
        subject: parsed.subject,
        bodyHtml: parsed.bodyHtml,
        bodyText: parsed.bodyText,
        snippet,
        folderId,
        priority: parsed.priority || 'NORMAL',
        scheduledAt: parsed.scheduledAt ? new Date(parsed.scheduledAt) : undefined,
        recipients: {
          create: [
            ...parsed.to.map((r) => ({ type: 'TO' as const, address: r.address, name: r.name })),
            ...(parsed.cc || []).map((r) => ({ type: 'CC' as const, address: r.address, name: r.name })),
            ...(parsed.bcc || []).map((r) => ({ type: 'BCC' as const, address: r.address, name: r.name })),
          ],
        },
      },
      include: { recipients: true },
    });
  }

  private async getPrimaryAccount(userId: string) {
    const account = await prisma.emailAccount.findFirst({
      where: { userId, isPrimary: true },
    });
    if (!account) throw new NotFoundException('No email account found');
    return account;
  }

  private buildSnippet(body: string): string {
    const text = body.replace(/<[^>]+>/g, '').trim();
    return text.slice(0, 200);
  }
}
