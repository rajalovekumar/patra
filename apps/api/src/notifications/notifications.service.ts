import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@mailsphere/database';
import { Prisma } from '@prisma/client';
import { buildPaginationMeta, normalizePagination } from '../common/utils/pagination.util';
import type { NotificationType } from '@prisma/client';

@Injectable()
export class NotificationsService {
  async findAll(userId: string, isRead?: boolean, page = 1, limit = 25) {
    const { skip, limit: take, page: p } = normalizePagination({ page, limit });
    const where: Record<string, unknown> = { userId };
    if (isRead !== undefined) where.isRead = isRead;

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notification.count({ where }),
    ]);

    return { data: notifications, meta: buildPaginationMeta(total, p, take) };
  }

  async getUnreadCount(userId: string) {
    const count = await prisma.notification.count({ where: { userId, isRead: false } });
    return { count };
  }

  async markAsRead(userId: string, notificationId: string) {
    const notification = await prisma.notification.findFirst({
      where: { id: notificationId, userId },
    });
    if (!notification) throw new NotFoundException('Notification not found');
    return prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return { success: true };
  }

  async create(
    userId: string,
    type: NotificationType,
    title: string,
    body?: string,
    data?: Record<string, unknown>,
  ) {
    return prisma.notification.create({
      data: { userId, type, title, body, data: (data || {}) as Prisma.InputJsonValue },
    });
  }

  async getPreferences(userId: string) {
    return prisma.notificationPreference.findMany({ where: { userId } });
  }

  async updatePreference(
    userId: string,
    type: NotificationType,
    channel: string,
    enabled: boolean,
  ) {
    return prisma.notificationPreference.upsert({
      where: {
        userId_type_channel: {
          userId,
          type,
          channel: channel as 'IN_APP' | 'DESKTOP' | 'BROWSER_PUSH' | 'EMAIL' | 'SOUND',
        },
      },
      create: {
        userId,
        type,
        channel: channel as 'IN_APP' | 'DESKTOP' | 'BROWSER_PUSH' | 'EMAIL' | 'SOUND',
        enabled,
      },
      update: { enabled },
    });
  }
}
