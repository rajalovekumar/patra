import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { prisma } from '@mailsphere/database';
import { Prisma } from '@prisma/client';
import { createRuleSchema } from '@mailsphere/shared';
import type { RuleConditionOperator, RuleActionType } from '@prisma/client';

@Injectable()
export class RulesService {
  private readonly logger = new Logger(RulesService.name);

  async findAll(userId: string) {
    return prisma.rule.findMany({
      where: { userId },
      include: { conditions: true, actions: { include: { label: true } } },
      orderBy: { priority: 'desc' },
    });
  }

  async findOne(userId: string, ruleId: string) {
    const rule = await prisma.rule.findFirst({
      where: { id: ruleId, userId },
      include: { conditions: true, actions: true },
    });
    if (!rule) throw new NotFoundException('Rule not found');
    return rule;
  }

  async create(userId: string, input: Record<string, unknown>) {
    const parsed = createRuleSchema.parse(input);
    return prisma.rule.create({
      data: {
        userId,
        name: parsed.name,
        trigger: parsed.trigger,
        conditions: {
          create: parsed.conditions.map((c, i) => ({
            field: c.field,
            operator: c.operator as RuleConditionOperator,
            value: c.value,
            groupIndex: c.groupIndex ?? i,
          })),
        },
        actions: {
          create: parsed.actions.map((a, i) => ({
            type: a.type as RuleActionType,
            params: (a.params || {}) as Prisma.InputJsonValue,
            labelId: a.labelId,
            folderId: a.folderId,
            sortOrder: i,
          })),
        },
      },
      include: { conditions: true, actions: true },
    });
  }

  async update(userId: string, ruleId: string, input: Record<string, unknown>) {
    await this.findOne(userId, ruleId);
    const parsed = createRuleSchema.parse(input);

    await prisma.ruleCondition.deleteMany({ where: { ruleId } });
    await prisma.ruleAction.deleteMany({ where: { ruleId } });

    return prisma.rule.update({
      where: { id: ruleId },
      data: {
        name: parsed.name,
        trigger: parsed.trigger,
        conditions: {
          create: parsed.conditions.map((c, i) => ({
            field: c.field,
            operator: c.operator as RuleConditionOperator,
            value: c.value,
            groupIndex: c.groupIndex ?? i,
          })),
        },
        actions: {
          create: parsed.actions.map((a, i) => ({
            type: a.type as RuleActionType,
            params: (a.params || {}) as Prisma.InputJsonValue,
            labelId: a.labelId,
            folderId: a.folderId,
            sortOrder: i,
          })),
        },
      },
      include: { conditions: true, actions: true },
    });
  }

  async delete(userId: string, ruleId: string) {
    await this.findOne(userId, ruleId);
    await prisma.rule.delete({ where: { id: ruleId } });
    return { success: true };
  }

  async toggle(userId: string, ruleId: string) {
    const rule = await this.findOne(userId, ruleId);
    return prisma.rule.update({
      where: { id: ruleId },
      data: { isEnabled: !rule.isEnabled },
      include: { conditions: true, actions: true },
    });
  }

  async evaluateOnReceive(userId: string, message: { id: string; threadId: string; fromAddress: string; subject: string; bodyText: string | null }) {
    return this.evaluateRules(userId, message, 'ON_RECEIVE');
  }

  async evaluateOnSend(userId: string, message: { id: string; threadId: string; fromAddress: string; subject: string; bodyText: string | null }) {
    return this.evaluateRules(userId, message, 'ON_SEND');
  }

  private async evaluateRules(
    userId: string,
    message: { id: string; threadId: string; fromAddress: string; subject: string; bodyText: string | null },
    trigger: 'ON_RECEIVE' | 'ON_SEND',
  ) {
    const rules = await prisma.rule.findMany({
      where: { userId, isEnabled: true, trigger },
      include: { conditions: true, actions: true },
      orderBy: { priority: 'desc' },
    });

    for (const rule of rules) {
      const matches = this.evaluateConditions(rule.conditions, message);
      if (!matches) continue;

      this.logger.log(`Rule "${rule.name}" matched message ${message.id}`);
      await this.executeActions(rule.actions, message);
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'RULE_TRIGGER',
          resource: 'rule',
          resourceId: rule.id,
          metadata: { messageId: message.id, trigger },
        },
      });

      if (rule.stopProcessing) break;
    }
  }

  private evaluateConditions(
    conditions: Array<{ field: string; operator: string; value: string }>,
    message: { fromAddress: string; subject: string; bodyText: string | null },
  ): boolean {
    return conditions.every((condition) => {
      const fieldValue = this.getFieldValue(condition.field, message);
      return this.compareValues(fieldValue, condition.operator, condition.value);
    });
  }

  private getFieldValue(field: string, message: { fromAddress: string; subject: string; bodyText: string | null }): string {
    switch (field) {
      case 'from':
      case 'fromAddress':
        return message.fromAddress;
      case 'subject':
        return message.subject;
      case 'body':
      case 'bodyText':
        return message.bodyText || '';
      default:
        return '';
    }
  }

  private compareValues(fieldValue: string, operator: string, ruleValue: string): boolean {
    const fv = fieldValue.toLowerCase();
    const rv = ruleValue.toLowerCase();
    switch (operator) {
      case 'CONTAINS': return fv.includes(rv);
      case 'NOT_CONTAINS': return !fv.includes(rv);
      case 'EQUALS': return fv === rv;
      case 'NOT_EQUALS': return fv !== rv;
      case 'STARTS_WITH': return fv.startsWith(rv);
      case 'ENDS_WITH': return fv.endsWith(rv);
      case 'REGEX': return new RegExp(ruleValue, 'i').test(fieldValue);
      default: return false;
    }
  }

  private async executeActions(
    actions: Array<{ type: string; params: unknown; labelId: string | null; folderId: string | null }>,
    message: { id: string; threadId: string },
  ) {
    for (const action of actions) {
      switch (action.type) {
        case 'MOVE_TO_FOLDER':
          if (action.folderId) {
            await prisma.emailMessage.update({
              where: { id: message.id },
              data: { folderId: action.folderId },
            });
          }
          break;
        case 'ADD_LABEL':
          if (action.labelId) {
            await prisma.messageLabel.upsert({
              where: { messageId_labelId: { messageId: message.id, labelId: action.labelId } },
              create: { messageId: message.id, labelId: action.labelId },
              update: {},
            });
          }
          break;
        case 'MARK_READ':
          await prisma.emailMessage.update({ where: { id: message.id }, data: { isRead: true } });
          break;
        case 'MARK_UNREAD':
          await prisma.emailMessage.update({ where: { id: message.id }, data: { isRead: false } });
          break;
        case 'STAR':
          await prisma.emailMessage.update({ where: { id: message.id }, data: { isStarred: true } });
          break;
        case 'ARCHIVE':
          await prisma.emailMessage.update({ where: { id: message.id }, data: { isArchived: true } });
          break;
        case 'DELETE':
          await prisma.emailMessage.update({ where: { id: message.id }, data: { isDeleted: true } });
          break;
        case 'SET_PRIORITY': {
          const params = action.params as { priority?: string };
          if (params?.priority) {
            await prisma.emailMessage.update({
              where: { id: message.id },
              data: { priority: params.priority as 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT' },
            });
          }
          break;
        }
        default:
          this.logger.warn(`Unhandled rule action type: ${action.type}`);
      }
    }
  }
}
