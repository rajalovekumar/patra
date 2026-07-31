import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { prisma } from '@mailsphere/database';
import { SYNC_QUEUE } from '../queue/queue.module';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    @InjectQueue(SYNC_QUEUE) private readonly syncQueue: Queue,
    private readonly config: ConfigService,
  ) {}

  async triggerSync(userId: string, accountId: string) {
    const account = await prisma.emailAccount.findFirst({
      where: { id: accountId, userId },
    });
    if (!account) throw new NotFoundException('Email account not found');

    await prisma.emailAccount.update({
      where: { id: accountId },
      data: { syncStatus: 'SYNCING' },
    });

    const job = await this.syncQueue.add('sync-account', { accountId, userId }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
    });

    this.logger.log(`Queued sync job ${job.id} for account ${accountId}`);
    return { jobId: job.id, status: 'queued' };
  }

  async getSyncStatus(userId: string, accountId: string) {
    const account = await prisma.emailAccount.findFirst({
      where: { id: accountId, userId },
      select: {
        syncStatus: true,
        lastSyncAt: true,
        lastSyncError: true,
      },
    });
    if (!account) throw new NotFoundException('Email account not found');
    return account;
  }
}
