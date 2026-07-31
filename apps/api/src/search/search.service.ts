import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';
import { prisma } from '@mailsphere/database';
import { searchSchema } from '@mailsphere/shared';
import type { SearchInput } from '@mailsphere/shared';
import { buildPaginationMeta, normalizePagination } from '../common/utils/pagination.util';

@Injectable()
export class SearchService implements OnModuleInit {
  private readonly logger = new Logger(SearchService.name);
  private client!: Client;
  private indexName!: string;

  constructor(private readonly config: ConfigService) {}

  onModuleInit(): void {
    const url = this.config.get<string>('elasticsearch.url')!;
    const prefix = this.config.get<string>('elasticsearch.indexPrefix')!;
    this.indexName = `${prefix}-messages`;
    this.client = new Client({ node: url });
    this.ensureIndex().catch((err) => this.logger.warn(`Elasticsearch index setup: ${err.message}`));
  }

  private async ensureIndex(): Promise<void> {
    const exists = await this.client.indices.exists({ index: this.indexName });
    if (!exists) {
      await this.client.indices.create({
        index: this.indexName,
        mappings: {
          properties: {
            messageId: { type: 'keyword' },
            threadId: { type: 'keyword' },
            userId: { type: 'keyword' },
            accountId: { type: 'keyword' },
            fromAddress: { type: 'keyword' },
            fromName: { type: 'text' },
            toAddresses: { type: 'keyword' },
            subject: { type: 'text', analyzer: 'standard' },
            bodyText: { type: 'text', analyzer: 'standard' },
            bodyHtml: { type: 'text', analyzer: 'standard' },
            snippet: { type: 'text' },
            hasAttachments: { type: 'boolean' },
            isRead: { type: 'boolean' },
            isStarred: { type: 'boolean' },
            labelIds: { type: 'keyword' },
            folderId: { type: 'keyword' },
            receivedAt: { type: 'date' },
            sentAt: { type: 'date' },
          },
        },
      });
    }
  }

  async indexMessage(message: {
    id: string;
    threadId: string;
    fromAddress: string;
    fromName: string | null;
    subject: string;
    bodyText: string | null;
    bodyHtml: string | null;
    snippet: string | null;
    hasAttachments: boolean;
    isRead: boolean;
    isStarred: boolean;
    folderId: string | null;
    receivedAt: Date | null;
    sentAt: Date | null;
    thread?: { emailAccountId: string; emailAccount?: { userId: string } };
    recipients?: Array<{ type: string; address: string }>;
  }): Promise<void> {
    try {
      const thread = message.thread || await prisma.emailThread.findUnique({
        where: { id: message.threadId },
        include: { emailAccount: true },
      });
      if (!thread) return;

      const account = 'emailAccount' in thread ? thread.emailAccount : await prisma.emailAccount.findUnique({
        where: { id: thread.emailAccountId },
      });
      if (!account) return;

      const recipients = message.recipients || await prisma.emailRecipient.findMany({
        where: { messageId: message.id },
      });

      await this.client.index({
        index: this.indexName,
        id: message.id,
        document: {
          messageId: message.id,
          threadId: message.threadId,
          userId: account.userId,
          accountId: thread.emailAccountId,
          fromAddress: message.fromAddress,
          fromName: message.fromName,
          toAddresses: recipients.filter((r) => r.type === 'TO').map((r) => r.address),
          subject: message.subject,
          bodyText: message.bodyText,
          bodyHtml: message.bodyHtml,
          snippet: message.snippet,
          hasAttachments: message.hasAttachments,
          isRead: message.isRead,
          isStarred: message.isStarred,
          folderId: message.folderId,
          receivedAt: message.receivedAt,
          sentAt: message.sentAt,
        },
      });
    } catch (error) {
      this.logger.warn(`Failed to index message ${message.id}: ${error instanceof Error ? error.message : error}`);
    }
  }

  async search(userId: string, input: SearchInput) {
    const parsed = searchSchema.parse(input);
    const { skip, limit, page } = normalizePagination({ page: parsed.page, limit: parsed.limit });
    const interpretedQuery = this.parseNaturalLanguage(parsed.query);

    const must: Record<string, unknown>[] = [{ term: { userId } }];

    if (interpretedQuery.from || parsed.from) {
      must.push({ term: { fromAddress: interpretedQuery.from || parsed.from } });
    }
    if (interpretedQuery.to || parsed.to) {
      must.push({ term: { toAddresses: interpretedQuery.to || parsed.to } });
    }
    if (interpretedQuery.subject || parsed.subject) {
      must.push({ match: { subject: interpretedQuery.subject || parsed.subject } });
    }
    if (parsed.hasAttachment) must.push({ term: { hasAttachments: true } });
    if (parsed.isUnread) must.push({ term: { isRead: false } });
    if (parsed.isStarred) must.push({ term: { isStarred: true } });
    if (parsed.folderId) must.push({ term: { folderId: parsed.folderId } });

    const textQuery = interpretedQuery.text || parsed.query;
    must.push({
      multi_match: {
        query: textQuery,
        fields: ['subject^3', 'bodyText', 'snippet', 'fromName', 'fromAddress'],
        type: 'best_fields',
        fuzziness: 'AUTO',
      },
    });

    const result = await this.client.search({
      index: this.indexName,
      from: skip,
      size: limit,
      query: { bool: { must } },
      sort: [{ receivedAt: { order: 'desc', missing: '_last' } }],
    });

    const hits = result.hits.hits;
    const threadIds = [...new Set(hits.map((h) => (h._source as { threadId: string }).threadId))];

    const threads = await prisma.emailThread.findMany({
      where: { id: { in: threadIds } },
      include: {
        messages: {
          where: { isDeleted: false },
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    const total = typeof result.hits.total === 'number'
      ? result.hits.total
      : result.hits.total?.value || 0;

    return {
      threads,
      total,
      interpretedQuery: { ...interpretedQuery, original: parsed.query },
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  private parseNaturalLanguage(query: string): {
    text?: string;
    from?: string;
    to?: string;
    subject?: string;
  } {
    const result: { text?: string; from?: string; to?: string; subject?: string } = {};
    let remaining = query;

    const fromMatch = remaining.match(/from:(\S+@[\S.]+)/i);
    if (fromMatch) {
      result.from = fromMatch[1];
      remaining = remaining.replace(fromMatch[0], '').trim();
    }

    const toMatch = remaining.match(/to:(\S+@[\S.]+)/i);
    if (toMatch) {
      result.to = toMatch[1];
      remaining = remaining.replace(toMatch[0], '').trim();
    }

    const subjectMatch = remaining.match(/subject:"([^"]+)"/i) || remaining.match(/subject:(\S+)/i);
    if (subjectMatch) {
      result.subject = subjectMatch[1];
      remaining = remaining.replace(subjectMatch[0], '').trim();
    }

    const hasAttachment = /has:attachment/i.test(remaining);
    if (hasAttachment) remaining = remaining.replace(/has:attachment/i, '').trim();

    const isUnread = /is:unread/i.test(remaining);
    if (isUnread) remaining = remaining.replace(/is:unread/i, '').trim();

    if (remaining) result.text = remaining;
    return result;
  }
}
