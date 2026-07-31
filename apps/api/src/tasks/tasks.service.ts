import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@mailsphere/database';
import { createTaskSchema } from '@mailsphere/shared';
import type { TaskStatus } from '@prisma/client';

@Injectable()
export class TasksService {
  async findAll(userId: string, status?: TaskStatus, assigneeId?: string) {
    const where: Record<string, unknown> = {
      OR: [{ creatorId: userId }, { assigneeId: userId }],
    };
    if (status) where.status = status;
    if (assigneeId) where.assigneeId = assigneeId;

    return prisma.task.findMany({
      where,
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
        assignee: { select: { id: true, email: true, firstName: true, lastName: true } },
        comments: { include: { user: { select: { id: true, firstName: true, lastName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, taskId: string) {
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        OR: [{ creatorId: userId }, { assigneeId: userId }],
      },
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
        assignee: { select: { id: true, email: true, firstName: true, lastName: true } },
        comments: { include: { user: { select: { id: true, firstName: true, lastName: true } } } },
        thread: true,
      },
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async create(userId: string, input: Record<string, unknown>) {
    const parsed = createTaskSchema.parse(input);
    return prisma.task.create({
      data: {
        creatorId: userId,
        title: parsed.title,
        description: parsed.description,
        priority: parsed.priority || 'MEDIUM',
        dueDate: parsed.dueDate ? new Date(parsed.dueDate) : undefined,
        assigneeId: parsed.assigneeId,
        threadId: parsed.threadId,
        messageId: parsed.messageId,
        tags: parsed.tags || [],
      },
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
        assignee: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
    });
  }

  async update(userId: string, taskId: string, input: Record<string, unknown>) {
    await this.findOne(userId, taskId);
    const parsed = createTaskSchema.parse(input);
    return prisma.task.update({
      where: { id: taskId },
      data: {
        title: parsed.title,
        description: parsed.description,
        priority: parsed.priority,
        dueDate: parsed.dueDate ? new Date(parsed.dueDate) : undefined,
        assigneeId: parsed.assigneeId,
        tags: parsed.tags,
      },
      include: {
        creator: { select: { id: true, email: true, firstName: true, lastName: true } },
        assignee: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
    });
  }

  async updateStatus(userId: string, taskId: string, status: TaskStatus) {
    await this.findOne(userId, taskId);
    return prisma.task.update({
      where: { id: taskId },
      data: {
        status,
        completedAt: status === 'DONE' ? new Date() : null,
      },
    });
  }

  async createFromEmail(userId: string, messageId: string) {
    const message = await prisma.emailMessage.findFirst({
      where: { id: messageId, thread: { emailAccount: { userId } } },
    });
    if (!message) throw new NotFoundException('Message not found');

    return prisma.task.create({
      data: {
        creatorId: userId,
        title: `Follow up: ${message.subject}`,
        description: message.snippet,
        threadId: message.threadId,
        messageId: message.id,
      },
    });
  }

  async addComment(userId: string, taskId: string, content: string) {
    await this.findOne(userId, taskId);
    return prisma.taskComment.create({
      data: { taskId, userId, content },
      include: { user: { select: { id: true, firstName: true, lastName: true } } },
    });
  }

  async delete(userId: string, taskId: string) {
    const task = await prisma.task.findFirst({ where: { id: taskId, creatorId: userId } });
    if (!task) throw new NotFoundException('Task not found');
    await prisma.task.delete({ where: { id: taskId } });
    return { success: true };
  }
}
