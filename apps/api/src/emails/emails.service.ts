import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@mailsphere/database';
import { buildPaginationMeta, normalizePagination } from '../common/utils/pagination.util';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class EmailsService {
  constructor(private readonly storageService: StorageService) {}
  async findOne(userId: string, messageId: string) {
    const message = await prisma.emailMessage.findFirst({
      where: {
        id: messageId,
        thread: { emailAccount: { userId } },
        isDeleted: false,
      },
      include: {
        recipients: true,
        attachments: true,
        messageLabels: { include: { label: true } },
        thread: true,
      },
    });
    if (!message) throw new NotFoundException('Message not found');
    return this.formatMessage(message);
  }

  async markAsRead(userId: string, messageId: string) {
    await this.assertOwnership(userId, messageId);
    const message = await prisma.emailMessage.update({
      where: { id: messageId },
      data: { isRead: true },
      include: { recipients: true, attachments: true },
    });
    await this.updateThreadUnreadCount(message.threadId);
    return this.formatMessage(message);
  }

  async markAsUnread(userId: string, messageId: string) {
    await this.assertOwnership(userId, messageId);
    const message = await prisma.emailMessage.update({
      where: { id: messageId },
      data: { isRead: false },
      include: { recipients: true, attachments: true },
    });
    await this.updateThreadUnreadCount(message.threadId);
    return this.formatMessage(message);
  }

  async toggleStar(userId: string, messageId: string) {
    const existing = await this.assertOwnership(userId, messageId);
    const message = await prisma.emailMessage.update({
      where: { id: messageId },
      data: { isStarred: !existing.isStarred },
      include: { recipients: true, attachments: true },
    });
    return this.formatMessage(message);
  }

  async batchAction(userId: string, messageIds: string[], action: string, params?: Record<string, unknown>) {
    for (const id of messageIds) {
      await this.assertOwnership(userId, id);
    }

    switch (action) {
      case 'markRead':
        await prisma.emailMessage.updateMany({ where: { id: { in: messageIds } }, data: { isRead: true } });
        break;
      case 'markUnread':
        await prisma.emailMessage.updateMany({ where: { id: { in: messageIds } }, data: { isRead: false } });
        break;
      case 'star':
        await prisma.emailMessage.updateMany({ where: { id: { in: messageIds } }, data: { isStarred: true } });
        break;
      case 'unstar':
        await prisma.emailMessage.updateMany({ where: { id: { in: messageIds } }, data: { isStarred: false } });
        break;
      case 'delete':
        await prisma.emailMessage.updateMany({ where: { id: { in: messageIds } }, data: { isDeleted: true } });
        break;
      case 'archive':
        await prisma.emailMessage.updateMany({ where: { id: { in: messageIds } }, data: { isArchived: true } });
        break;
      case 'moveToFolder':
        if (params?.folderId) {
          await prisma.emailMessage.updateMany({
            where: { id: { in: messageIds } },
            data: { folderId: params.folderId as string },
          });
        }
        break;
      default:
        throw new NotFoundException(`Unknown action: ${action}`);
    }

    return { success: true, count: messageIds.length };
  }

  async uploadAttachment(userId: string, file: { buffer: Buffer; originalname: string; mimetype: string }) {
    const key = this.storageService.generateKey(userId, file.originalname);
    const result = await this.storageService.upload(key, file.buffer, file.mimetype);
    return {
      filename: file.originalname,
      contentType: file.mimetype,
      sizeBytes: file.buffer.length,
      storageKey: result.key,
      downloadUrl: result.url,
    };
  }

  private async assertOwnership(userId: string, messageId: string) {
    const message = await prisma.emailMessage.findFirst({
      where: { id: messageId, thread: { emailAccount: { userId } } },
    });
    if (!message) throw new NotFoundException('Message not found');
    return message;
  }

  private async updateThreadUnreadCount(threadId: string) {
    const unreadCount = await prisma.emailMessage.count({
      where: { threadId, isRead: false, isDeleted: false },
    });
    await prisma.emailThread.update({ where: { id: threadId }, data: { unreadCount } });
  }

  private formatMessage(message: {
    id: string;
    threadId: string;
    direction: string;
    status: string;
    fromAddress: string;
    fromName: string | null;
    subject: string;
    bodyHtml: string | null;
    bodyText: string | null;
    priority: string;
    isRead: boolean;
    isStarred: boolean;
    isImportant: boolean;
    hasAttachments: boolean;
    scheduledAt: Date | null;
    sentAt: Date | null;
    receivedAt: Date | null;
    recipients: Array<{ type: string; address: string; name: string | null }>;
    attachments?: Array<{ id: string; filename: string; contentType: string; sizeBytes: number }>;
    messageLabels?: Array<{ label: { id: string; name: string; color: string } }>;
  }) {
    return {
      id: message.id,
      threadId: message.threadId,
      direction: message.direction,
      status: message.status,
      from: { address: message.fromAddress, name: message.fromName },
      to: message.recipients.filter((r) => r.type === 'TO').map((r) => ({ address: r.address, name: r.name })),
      cc: message.recipients.filter((r) => r.type === 'CC').map((r) => ({ address: r.address, name: r.name })),
      bcc: message.recipients.filter((r) => r.type === 'BCC').map((r) => ({ address: r.address, name: r.name })),
      subject: message.subject,
      bodyHtml: message.bodyHtml,
      bodyText: message.bodyText,
      priority: message.priority,
      isRead: message.isRead,
      isStarred: message.isStarred,
      isImportant: message.isImportant,
      hasAttachments: message.hasAttachments,
      attachments: message.attachments || [],
      labels: message.messageLabels?.map((ml) => ml.label) || [],
      scheduledAt: message.scheduledAt,
      sentAt: message.sentAt,
      receivedAt: message.receivedAt,
    };
  }
}
