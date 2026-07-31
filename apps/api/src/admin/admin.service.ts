import { ForbiddenException, Injectable } from '@nestjs/common';
import { prisma } from '@mailsphere/database';
import { buildPaginationMeta, normalizePagination } from '../common/utils/pagination.util';

@Injectable()
export class AdminService {
  async assertAdmin(userId: string, organizationId?: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: { include: { role: true } },
      },
    });
    if (!user) throw new ForbiddenException('Access denied');

    const isAdmin = user.userRoles.some(
      (ur) => ur.role.slug === 'admin' || ur.role.slug === 'owner',
    );
    if (!isAdmin && !organizationId) {
      throw new ForbiddenException('Admin access required');
    }
    return user;
  }

  async listUsers(adminUserId: string, page = 1, limit = 25) {
    const admin = await this.assertAdmin(adminUserId);
    const { skip, limit: take, page: p } = normalizePagination({ page, limit });

    const where = admin.organizationId
      ? { organizationId: admin.organizationId }
      : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          status: true,
          lastLoginAt: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return { data: users, meta: buildPaginationMeta(total, p, take) };
  }

  async getAuditLogs(adminUserId: string, page = 1, limit = 50, action?: string) {
    const admin = await this.assertAdmin(adminUserId);
    const { skip, limit: take, page: p } = normalizePagination({ page, limit });

    const where: Record<string, unknown> = {};
    if (admin.organizationId) where.organizationId = admin.organizationId;
    if (action) where.action = action;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { data: logs, meta: buildPaginationMeta(total, p, take) };
  }

  async getAnalytics(adminUserId: string) {
    const admin = await this.assertAdmin(adminUserId);
    const orgFilter = admin.organizationId ? { organizationId: admin.organizationId } : {};

    const [totalUsers, activeUsers, totalEmails, recentLogins] = await Promise.all([
      prisma.user.count({ where: orgFilter }),
      prisma.user.count({ where: { ...orgFilter, status: 'ACTIVE' } }),
      prisma.emailMessage.count({
        where: {
          thread: admin.organizationId
            ? { emailAccount: { user: { organizationId: admin.organizationId } } }
            : {},
        },
      }),
      prisma.user.count({
        where: {
          ...orgFilter,
          lastLoginAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      }),
    ]);

    return {
      totalUsers,
      activeUsers,
      totalEmails,
      recentLogins,
      generatedAt: new Date().toISOString(),
    };
  }

  async getAiUsage(adminUserId: string, page = 1, limit = 50) {
    const admin = await this.assertAdmin(adminUserId);
    const { skip, limit: take, page: p } = normalizePagination({ page, limit });

    const where = admin.organizationId
      ? { user: { organizationId: admin.organizationId } }
      : {};

    const [logs, total, aggregates] = await Promise.all([
      prisma.aiUsageLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
        },
      }),
      prisma.aiUsageLog.count({ where }),
      prisma.aiUsageLog.groupBy({
        by: ['provider', 'feature'],
        where,
        _sum: { totalTokens: true, costUsd: true },
        _count: true,
      }),
    ]);

    return {
      data: logs,
      aggregates,
      meta: buildPaginationMeta(total, p, take),
    };
  }
}
