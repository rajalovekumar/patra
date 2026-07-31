import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@mailsphere/database';

@Injectable()
export class FoldersService {
  async findAll(userId: string, accountId?: string) {
    const where: Record<string, unknown> = {
      emailAccount: { userId },
    };
    if (accountId) where.emailAccountId = accountId;

    return prisma.folder.findMany({
      where,
      orderBy: { sortOrder: 'asc' },
      include: { children: true },
    });
  }

  async create(userId: string, accountId: string, name: string, parentId?: string) {
    const account = await prisma.emailAccount.findFirst({
      where: { id: accountId, userId },
    });
    if (!account) throw new NotFoundException('Email account not found');

    return prisma.folder.create({
      data: {
        emailAccountId: accountId,
        name,
        type: 'CUSTOM',
        parentId,
      },
    });
  }

  async update(userId: string, folderId: string, data: { name?: string; isPinned?: boolean }) {
    await this.assertOwnership(userId, folderId);
    return prisma.folder.update({ where: { id: folderId }, data });
  }

  async delete(userId: string, folderId: string) {
    const folder = await this.assertOwnership(userId, folderId);
    if (folder.type !== 'CUSTOM') {
      throw new NotFoundException('Cannot delete system folder');
    }
    await prisma.folder.delete({ where: { id: folderId } });
    return { success: true };
  }

  private async assertOwnership(userId: string, folderId: string) {
    const folder = await prisma.folder.findFirst({
      where: { id: folderId, emailAccount: { userId } },
    });
    if (!folder) throw new NotFoundException('Folder not found');
    return folder;
  }
}
