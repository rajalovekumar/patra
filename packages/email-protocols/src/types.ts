export interface ProviderCredentials {
  email: string;
  password?: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface RawEmail {
  messageId: string;
  inReplyTo?: string;
  references: string[];
  from: { address: string; name?: string };
  to: Array<{ address: string; name?: string }>;
  cc: Array<{ address: string; name?: string }>;
  bcc: Array<{ address: string; name?: string }>;
  subject: string;
  bodyText?: string;
  bodyHtml?: string;
  date: Date;
  attachments: Array<{
    filename: string;
    contentType: string;
    size: number;
    content: Buffer;
    contentId?: string;
    disposition: 'attachment' | 'inline';
  }>;
  headers: Record<string, string>;
}

export interface OutboundEmail {
  from: { address: string; name?: string };
  to: Array<{ address: string; name?: string }>;
  cc?: Array<{ address: string; name?: string }>;
  bcc?: Array<{ address: string; name?: string }>;
  subject: string;
  bodyHtml: string;
  bodyText?: string;
  inReplyTo?: string;
  references?: string[];
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType: string;
  }>;
}

export interface SendResult {
  messageId: string;
  accepted: string[];
  rejected: string[];
}

export interface EmailProviderAdapter {
  connect(credentials: ProviderCredentials): Promise<void>;
  fetchMessages(since?: Date): Promise<RawEmail[]>;
  sendMessage(message: OutboundEmail): Promise<SendResult>;
  disconnect(): Promise<void>;
}
