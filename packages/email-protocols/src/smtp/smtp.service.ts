import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import type { OutboundEmail, ProviderCredentials, SendResult } from '../types';

export class SmtpService {
  private transporter: Transporter | null = null;

  async connect(config: {
    host: string;
    port: number;
    secure: boolean;
    credentials?: ProviderCredentials;
  }): Promise<void> {
    this.transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.credentials?.password
        ? { user: config.credentials.email, pass: config.credentials.password }
        : undefined,
      tls: { rejectUnauthorized: false },
    });
    await this.transporter.verify();
  }

  async send(message: OutboundEmail): Promise<SendResult> {
    if (!this.transporter) {
      throw new Error('SMTP transporter not connected');
    }

    const result = await this.transporter.sendMail({
      from: message.from.name
        ? `"${message.from.name}" <${message.from.address}>`
        : message.from.address,
      to: message.to.map((r) => (r.name ? `"${r.name}" <${r.address}>` : r.address)),
      cc: message.cc?.map((r) => (r.name ? `"${r.name}" <${r.address}>` : r.address)),
      bcc: message.bcc?.map((r) => (r.name ? `"${r.name}" <${r.address}>` : r.address)),
      subject: message.subject,
      html: message.bodyHtml,
      text: message.bodyText,
      inReplyTo: message.inReplyTo,
      references: message.references?.join(' '),
      attachments: message.attachments?.map((a) => ({
        filename: a.filename,
        content: a.content,
        contentType: a.contentType,
      })),
    });

    return {
      messageId: result.messageId || `generated-${Date.now()}@mailsphere.ai`,
      accepted: (result.accepted as string[]) || [],
      rejected: (result.rejected as string[]) || [],
    };
  }

  disconnect(): void {
    this.transporter = null;
  }
}

export const smtpService = new SmtpService();
