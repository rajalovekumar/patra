import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { prisma } from '@mailsphere/database';
import { Prisma } from '@prisma/client';
import { updateUserSchema } from '@mailsphere/shared';
import { encrypt } from '../common/utils/encryption.util';

@Injectable()
export class UsersService {
  constructor(private readonly config: ConfigService) {}
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        emailAccounts: { select: { id: true, email: true, displayName: true, isPrimary: true, status: true } },
        labels: true,
        signatures: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');
    const { passwordHash: _, ...rest } = user;
    return rest;
  }

  async updateProfile(userId: string, input: Record<string, unknown>) {
    const data = updateUserSchema.parse(input);
    const user = await prisma.user.update({
      where: { id: userId },
      data,
    });
    const { passwordHash: _, ...rest } = user;
    return rest;
  }

  async listEmailAccounts(userId: string) {
    return prisma.emailAccount.findMany({ where: { userId } });
  }

  async connectEmailAccount(userId: string, input: {
    email: string;
    provider: string;
    displayName?: string;
    imapHost?: string;
    imapPort?: number;
    smtpHost?: string;
    smtpPort?: number;
    credentials?: Record<string, string>;
  }) {
    let credentialsEnc: string | undefined;
    if (input.credentials) {
      const encryptionKey = this.config.get<string>('encryption.key')!;
      credentialsEnc = encrypt(JSON.stringify(input.credentials), encryptionKey);
    }

    return prisma.emailAccount.create({
      data: {
        userId,
        email: input.email,
        displayName: input.displayName,
        provider: input.provider as 'IMAP' | 'GMAIL_API' | 'MICROSOFT_GRAPH',
        imapHost: input.imapHost,
        imapPort: input.imapPort,
        smtpHost: input.smtpHost,
        smtpPort: input.smtpPort,
        credentialsEnc,
        isPrimary: false,
      },
    });
  }

  async getSettings(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { settings: true, keyboardShortcuts: true, theme: true, locale: true, timezone: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateSettings(userId: string, settings: Record<string, unknown>) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const merged = { ...(user.settings as Prisma.JsonObject), ...settings } as Prisma.InputJsonValue;
    return prisma.user.update({
      where: { id: userId },
      data: { settings: merged },
      select: { settings: true },
    });
  }
}
