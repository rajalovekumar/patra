import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@mailsphere/database';

@Injectable()
export class LabelsService {
  async findAll(userId: string) {
    return prisma.label.findMany({
      where: { userId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async create(userId: string, name: string, color: string) {
    return prisma.label.create({
      data: { userId, name, color },
    });
  }

  async update(userId: string, labelId: string, data: { name?: string; color?: string }) {
    await this.assertOwnership(userId, labelId);
    return prisma.label.update({ where: { id: labelId }, data });
  }

  async delete(userId: string, labelId: string) {
    const label = await this.assertOwnership(userId, labelId);
    if (label.isSystem) throw new NotFoundException('Cannot delete system label');
    await prisma.label.delete({ where: { id: labelId } });
    return { success: true };
  }

  async applyToMessage(userId: string, messageId: string, labelId: string) {
    await this.assertOwnership(userId, labelId);
    const message = await prisma.emailMessage.findFirst({
      where: { id: messageId, thread: { emailAccount: { userId } } },
    });
    if (!message) throw new NotFoundException('Message not found');

    await prisma.messageLabel.upsert({
      where: { messageId_labelId: { messageId, labelId } },
      create: { messageId, labelId },
      update: {},
    });

    return prisma.emailMessage.findUnique({
      where: { id: messageId },
      include: { messageLabels: { include: { label: true } } },
    });
  }

  async removeFromMessage(userId: string, messageId: string, labelId: string) {
    await this.assertOwnership(userId, labelId);
    await prisma.messageLabel.deleteMany({ where: { messageId, labelId } });
    return { success: true };
  }

  private async assertOwnership(userId: string, labelId: string) {
    const label = await prisma.label.findFirst({ where: { id: labelId, userId } });
    if (!label) throw new NotFoundException('Label not found');
    return label;
  }
}
