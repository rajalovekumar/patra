import { ImapFlow } from 'imapflow';
import { simpleParser, type AddressObject } from 'mailparser';
import type { ProviderCredentials, RawEmail } from '../types';

function getAddresses(field: AddressObject | AddressObject[] | undefined): Array<{ address: string; name?: string }> {
  if (!field) return [];
  const obj = Array.isArray(field) ? field[0] : field;
  return (obj?.value || []).map((v) => ({
    address: v.address || '',
    name: v.name || undefined,
  }));
}

function getFromAddress(field: AddressObject | AddressObject[] | undefined) {
  const addresses = getAddresses(field);
  return {
    address: addresses[0]?.address || 'unknown@unknown.com',
    name: addresses[0]?.name,
  };
}

export class ImapService {
  private client: ImapFlow | null = null;

  async connect(config: {
    host: string;
    port: number;
    secure: boolean;
    credentials: ProviderCredentials;
  }): Promise<void> {
    this.client = new ImapFlow({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.credentials.email,
        pass: config.credentials.password || '',
      },
      logger: false,
      tls: { rejectUnauthorized: false },
    });
    await this.client.connect();
  }

  async fetchMessages(mailbox = 'INBOX', since?: Date): Promise<RawEmail[]> {
    if (!this.client) {
      throw new Error('IMAP client not connected');
    }

    const lock = await this.client.getMailboxLock(mailbox);
    const emails: RawEmail[] = [];

    try {
      const searchCriteria = since ? { since } : { all: true };
      const messages = this.client.fetch(searchCriteria, {
        source: true,
        uid: true,
      });

      for await (const msg of messages) {
        if (!msg.source) continue;
        const parsed = await simpleParser(msg.source);
        emails.push({
          messageId: parsed.messageId || `uid-${msg.uid}@imap`,
          inReplyTo: parsed.inReplyTo || undefined,
          references: parsed.references
            ? (Array.isArray(parsed.references) ? parsed.references : [parsed.references])
            : [],
          from: getFromAddress(parsed.from),
          to: getAddresses(parsed.to),
          cc: getAddresses(parsed.cc),
          bcc: getAddresses(parsed.bcc),
          subject: parsed.subject || '(No Subject)',
          bodyText: parsed.text || undefined,
          bodyHtml: typeof parsed.html === 'string' ? parsed.html : undefined,
          date: parsed.date || new Date(),
          attachments: (parsed.attachments || []).map((a) => ({
            filename: a.filename || 'attachment',
            contentType: a.contentType,
            size: a.size,
            content: a.content,
            contentId: a.contentId || undefined,
            disposition: a.contentDisposition === 'inline' ? 'inline' : 'attachment',
          })),
          headers: Object.fromEntries(
            Array.from(parsed.headers).map(([k, v]) => [k, String(v)]),
          ),
        });
      }
    } finally {
      lock.release();
    }

    return emails;
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.logout();
      this.client = null;
    }
  }
}

export const imapService = new ImapService();
