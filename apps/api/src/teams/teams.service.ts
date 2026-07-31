import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@mailsphere/database';

@Injectable()
export class TeamsService {
  async getSharedMailboxes(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });
    if (!user?.organizationId) return [];

    return prisma.sharedMailbox.findMany({
      where: { organizationId: user.organizationId },
      include: {
        members: {
          include: {
            user: { select: { id: true, email: true, firstName: true, lastName: true } },
          },
        },
      },
    });
  }

  async createSharedMailbox(
    userId: string,
    data: { name: string; email: string; description?: string },
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });
    if (!user?.organizationId) {
      throw new NotFoundException('User is not part of an organization');
    }

    return prisma.sharedMailbox.create({
      data: {
        organizationId: user.organizationId,
        name: data.name,
        email: data.email,
        description: data.description,
        members: {
          create: { userId, role: 'OWNER' },
        },
      },
      include: { members: { include: { user: true } } },
    });
  }

  async addMember(userId: string, mailboxId: string, memberUserId: string, role: string) {
    const mailbox = await this.assertMailboxAdmin(userId, mailboxId);
    return prisma.sharedMailboxMember.create({
      data: {
        sharedMailboxId: mailbox.id,
        userId: memberUserId,
        role: role as 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER',
      },
      include: { user: { select: { id: true, email: true, firstName: true, lastName: true } } },
    });
  }

  async removeMember(userId: string, mailboxId: string, memberUserId: string) {
    await this.assertMailboxAdmin(userId, mailboxId);
    await prisma.sharedMailboxMember.delete({
      where: { sharedMailboxId_userId: { sharedMailboxId: mailboxId, userId: memberUserId } },
    });
    return { success: true };
  }

  async createDelegation(
    userId: string,
    delegateId: string,
    permission: string,
    expiresAt?: Date,
  ) {
    return prisma.delegation.create({
      data: {
        delegatorId: userId,
        delegateId,
        permission: permission as 'READ' | 'SEND_AS' | 'SEND_ON_BEHALF' | 'FULL_ACCESS',
        expiresAt,
      },
    });
  }

  async getDelegations(userId: string) {
    return prisma.delegation.findMany({
      where: { OR: [{ delegatorId: userId }, { delegateId: userId }] },
      include: {
        delegator: { select: { id: true, email: true, firstName: true, lastName: true } },
        delegate: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
    });
  }

  private async assertMailboxAdmin(userId: string, mailboxId: string) {
    const member = await prisma.sharedMailboxMember.findFirst({
      where: {
        sharedMailboxId: mailboxId,
        userId,
        role: { in: ['OWNER', 'ADMIN'] },
      },
      include: { sharedMailbox: true },
    });
    if (!member) throw new NotFoundException('Shared mailbox not found or insufficient permissions');
    return member.sharedMailbox;
  }
}
