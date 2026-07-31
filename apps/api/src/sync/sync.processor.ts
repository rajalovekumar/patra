import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Job } from 'bullmq';
import { prisma } from '@mailsphere/database';
import { ImapService } from '@mailsphere/email-protocols';
import { SYNC_QUEUE } from '../queue/queue.module';
import { decrypt } from '../common/utils/encryption.util';
import { SearchService } from '../search/search.service';
import { RulesService } from '../rules/rules.service';
import { EmailGateway } from '../websocket/email.gateway';

interface SyncJobData {
  accountId: string;
  userId: string;
}

@Processor(SYNC_QUEUE)
export class SyncProcessor extends WorkerHost {
  private readonly logger = new Logger(SyncProcessor.name);

  constructor(
    private readonly config: ConfigService,
    private readonly searchService: SearchService,
    private readonly rulesService: RulesService,
    private readonly emailGateway: EmailGateway,
  ) {
    super();
  }

  async process(job: Job<SyncJobData>): Promise<void> {
    const { accountId, userId } = job.data;
    this.logger.log(`Processing sync for account ${accountId}`);

    const account = await prisma.emailAccount.findUnique({ where: { id: accountId } });
    if (!account) {
      throw new Error(`Account ${accountId} not found`);
    }

    try {
      const imap = new ImapService();
      const credentials = this.getCredentials(account);

      await imap.connect({
        host: account.imapHost || 'localhost',
        port: account.imapPort || 1143,
        secure: account.imapSecure,
        credentials,
      });

      const since = account.lastSyncAt || undefined;
      const rawEmails = await imap.fetchMessages('INBOX', since);
      await imap.disconnect();

      const inboxFolder = await prisma.folder.findFirst({
        where: { emailAccountId: accountId, type: 'INBOX' },
      });

      let synced = 0;
      for (const raw of rawEmails) {
        const existing = await prisma.emailMessage.findFirst({
          where: {
            messageId: raw.messageId,
            thread: { emailAccountId: accountId },
          },
        });
        if (existing) continue;

        const thread = await prisma.emailThread.create({
          data: {
            emailAccountId: accountId,
            subject: raw.subject,
            snippet: (raw.bodyText || '').slice(0, 200),
            participants: [raw.from.address, ...raw.to.map((t) => t.address)],
            lastMessageAt: raw.date,
            messageCount: 1,
            externalId: raw.messageId,
          },
        });

        const message = await prisma.emailMessage.create({
          data: {
            threadId: thread.id,
            folderId: inboxFolder?.id,
            messageId: raw.messageId,
            inReplyTo: raw.inReplyTo,
            references: raw.references,
            direction: 'INBOUND',
            status: 'DELIVERED',
            fromAddress: raw.from.address,
            fromName: raw.from.name,
            subject: raw.subject,
            bodyText: raw.bodyText,
            bodyHtml: raw.bodyHtml,
            snippet: (raw.bodyText || '').slice(0, 200),
            receivedAt: raw.date,
            headers: raw.headers,
            hasAttachments: raw.attachments.length > 0,
            recipients: {
              create: [
                ...raw.to.map((r) => ({ type: 'TO' as const, address: r.address, name: r.name })),
                ...raw.cc.map((r) => ({ type: 'CC' as const, address: r.address, name: r.name })),
              ],
            },
          },
          include: { thread: true, recipients: true },
        });

        await this.searchService.indexMessage(message);
        await this.rulesService.evaluateOnReceive(userId, message);
        this.emailGateway.emitNewEmail(userId, message);
        synced++;
      }

      await prisma.emailAccount.update({
        where: { id: accountId },
        data: {
          syncStatus: 'COMPLETED',
          lastSyncAt: new Date(),
          lastSyncError: null,
        },
      });

      this.emailGateway.emitSyncStatus(userId, accountId, 'COMPLETED');
      this.logger.log(`Synced ${synced} new messages for account ${accountId}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await prisma.emailAccount.update({
        where: { id: accountId },
        data: { syncStatus: 'FAILED', lastSyncError: errorMessage },
      });
      this.emailGateway.emitSyncStatus(userId, accountId, 'FAILED', errorMessage);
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
}
