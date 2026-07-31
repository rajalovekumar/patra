import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@mailsphere/database';
import { buildPaginationMeta, normalizePagination } from '../common/utils/pagination.util';

interface ThreadFilter {
  folderId?: string;
  labelId?: string;
  isUnread?: boolean;
  isStarred?: boolean;
  isImportant?: boolean;
  search?: string;
}

@Injectable()
export class ThreadsService {
  async findAll(
    userId: string,
    filter: ThreadFilter = {},
    page = 1,
    limit = 25,
    sortField = 'lastMessageAt',
    sortOrder: 'asc' | 'desc' = 'desc',
  ) {
    const { skip, limit: take, page: p } = normalizePagination({ page, limit });

    const accounts = await prisma.emailAccount.findMany({
      where: { userId },
      select: { id: true },
    });
    const accountIds = accounts.map((a) => a.id);

    const where: Record<string, unknown> = {
      emailAccountId: { in: accountIds },
    };

    if (filter.folderId) {
      where.messages = { some: { folderId: filter.folderId, isDeleted: false } };
    }
    if (filter.isUnread) where.unreadCount = { gt: 0 };
    if (filter.isStarred) where.isStarred = true;
    if (filter.isImportant) where.isImportant = true;
    if (filter.search) {
      where.OR = [
        { subject: { contains: filter.search, mode: 'insensitive' } },
        { snippet: { contains: filter.search, mode: 'insensitive' } },
      ];
    }
    if (filter.labelId) {
      where.messages = {
        some: {
          messageLabels: { some: { labelId: filter.labelId } },
          isDeleted: false,
        },
      };
    }

    const orderBy = { [sortField]: sortOrder };

    const [threads, total] = await Promise.all([
      prisma.emailThread.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          messages: {
            where: { isDeleted: false },
            take: 1,
            orderBy: { createdAt: 'desc' },
            include: { messageLabels: { include: { label: true } } },
          },
        },
      }),
      prisma.emailThread.count({ where }),
    ]);

    return {
      data: threads.map((t) => this.formatThread(t)),
      meta: buildPaginationMeta(total, p, take),
    };
  }

  async findOne(userId: string, threadId: string) {
    const thread = await prisma.emailThread.findFirst({
      where: { id: threadId, emailAccount: { userId } },
      include: {
        messages: {
          where: { isDeleted: false },
          orderBy: { createdAt: 'asc' },
          include: {
            recipients: true,
            attachments: true,
            messageLabels: { include: { label: true } },
          },
        },
      },
    });
    if (!thread) throw new NotFoundException('Thread not found');
    return this.formatThread(thread, true);
  }

  async archive(userId: string, threadId: string) {
    await this.assertOwnership(userId, threadId);
    const archiveFolder = await this.getSystemFolder(userId, 'ARCHIVE');
    await prisma.emailMessage.updateMany({
      where: { threadId },
      data: { isArchived: true, folderId: archiveFolder?.id },
    });
    return this.findOne(userId, threadId);
  }

  async delete(userId: string, threadId: string) {
    await this.assertOwnership(userId, threadId);
    const trashFolder = await this.getSystemFolder(userId, 'TRASH');
    await prisma.emailMessage.updateMany({
      where: { threadId },
      data: { isDeleted: true, folderId: trashFolder?.id },
    });
    return { success: true };
  }

  async snooze(userId: string, threadId: string, snoozeUntil: Date) {
    await this.assertOwnership(userId, threadId);
    await prisma.snoozedEmail.upsert({
      where: { id: `${userId}-${threadId}` },
      create: { userId, threadId, snoozeUntil },
      update: { snoozeUntil },
    }).catch(async () => {
      await prisma.snoozedEmail.create({ data: { userId, threadId, snoozeUntil } });
    });
    return this.findOne(userId, threadId);
  }

  async move(userId: string, threadId: string, folderId: string) {
    await this.assertOwnership(userId, threadId);
    const folder = await prisma.folder.findFirst({
      where: { id: folderId, emailAccount: { userId } },
    });
    if (!folder) throw new NotFoundException('Folder not found');
    await prisma.emailMessage.updateMany({
      where: { threadId },
      data: { folderId },
    });
    return this.findOne(userId, threadId);
  }

  async toggleStar(userId: string, threadId: string) {
    const thread = await this.assertOwnership(userId, threadId);
    await prisma.emailThread.update({
      where: { id: threadId },
      data: { isStarred: !thread.isStarred },
    });
    return this.findOne(userId, threadId);
  }

  private async assertOwnership(userId: string, threadId: string) {
    const thread = await prisma.emailThread.findFirst({
      where: { id: threadId, emailAccount: { userId } },
    });
    if (!thread) throw new NotFoundException('Thread not found');
    return thread;
  }

  private async getSystemFolder(userId: string, type: string) {
    const account = await prisma.emailAccount.findFirst({ where: { userId, isPrimary: true } });
    if (!account) return null;
    return prisma.folder.findFirst({ where: { emailAccountId: account.id, type: type as 'ARCHIVE' | 'TRASH' } });
  }

  private formatThread(
    thread: {
      id: string;
      subject: string;
      snippet: string | null;
      participants: string[];
      messageCount: number;
      unreadCount: number;
      hasAttachments: boolean;
      isStarred: boolean;
      isImportant: boolean;
      isPinned: boolean;
      lastMessageAt: Date;
      aiSummary: string | null;
      aiCategory: string | null;
      aiPriority: string | null;
      messages?: Array<{
        id: string;
        fromAddress: string;
        fromName: string | null;
        subject: string;
        snippet: string | null;
        isRead: boolean;
        receivedAt: Date | null;
        sentAt: Date | null;
        messageLabels?: Array<{ label: { id: string; name: string; color: string } }>;
        recipients?: Array<{ type: string; address: string; name: string | null }>;
        attachments?: unknown[];
        bodyHtml?: string | null;
        bodyText?: string | null;
        direction?: string;
        status?: string;
        priority?: string;
        isStarred?: boolean;
        isImportant?: boolean;
        hasAttachments?: boolean;
        scheduledAt?: Date | null;
      }>;
    },
    includeMessages = false,
  ) {
    const labels = thread.messages?.[0]?.messageLabels?.map((ml) => ml.label) || [];
    return {
      id: thread.id,
      subject: thread.subject,
      snippet: thread.snippet,
      participants: thread.participants,
      messageCount: thread.messageCount,
      unreadCount: thread.unreadCount,
      hasAttachments: thread.hasAttachments,
      isStarred: thread.isStarred,
      isImportant: thread.isImportant,
      isPinned: thread.isPinned,
      labels,
      lastMessageAt: thread.lastMessageAt,
      aiSummary: thread.aiSummary,
      aiCategory: thread.aiCategory,
      aiPriority: thread.aiPriority,
      messages: includeMessages
        ? thread.messages?.map((m) => ({
            id: m.id,
            direction: m.direction,
            status: m.status,
            from: { address: m.fromAddress, name: m.fromName },
            subject: m.subject,
            snippet: m.snippet,
            bodyHtml: m.bodyHtml,
            bodyText: m.bodyText,
            isRead: m.isRead,
            isStarred: m.isStarred,
            isImportant: m.isImportant,
            hasAttachments: m.hasAttachments,
            priority: m.priority,
            labels: m.messageLabels?.map((ml) => ml.label) || [],
            receivedAt: m.receivedAt,
            sentAt: m.sentAt,
            scheduledAt: m.scheduledAt,
          }))
        : undefined,
    };
  }
}
