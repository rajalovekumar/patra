import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { prisma } from '@mailsphere/database';
import { SYSTEM_FOLDERS } from '@mailsphere/shared';
import * as bcrypt from 'bcrypt';
import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import type {
  RegistrationResponseJSON,
  AuthenticationResponseJSON,
} from '@simplewebauthn/types';
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from '@simplewebauthn/server';
import { JwtPayload } from '../common/decorators/current-user.decorator';

interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

const pendingChallenges = new Map<string, { challenge: string; userId?: string; type: string }>();

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        displayName: `${input.firstName} ${input.lastName}`,
        status: 'ACTIVE',
        emailVerified: false,
      },
    });

    await this.createDefaultEmailAccount(user.id, input.email, input.firstName, input.lastName);

    const tokens = await this.issueTokens(user.id, user.email, user.organizationId);
    return { ...tokens, user: this.sanitizeUser(user) };
  }

  async login(input: { email: string; password: string; totpCode?: string }) {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const twoFactor = await prisma.twoFactorSecret.findUnique({
      where: { userId_method: { userId: user.id, method: 'TOTP' } },
    });

    if (twoFactor?.isEnabled) {
      if (!input.totpCode) {
        throw new UnauthorizedException('2FA code required');
      }
      const validTotp = authenticator.verify({ token: input.totpCode, secret: twoFactor.secret! });
      if (!validTotp) {
        const backupValid = twoFactor.backupCodes.includes(input.totpCode);
        if (!backupValid) {
          throw new UnauthorizedException('Invalid 2FA code');
        }
        await prisma.twoFactorSecret.update({
          where: { id: twoFactor.id },
          data: { backupCodes: twoFactor.backupCodes.filter((c) => c !== input.totpCode) },
        });
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), lastActiveAt: new Date() },
    });

    const tokens = await this.issueTokens(user.id, user.email, user.organizationId);
    return { ...tokens, user: this.sanitizeUser(user) };
  }

  async refresh(refreshToken: string) {
    const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await prisma.user.findUnique({ where: { id: stored.userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    return this.issueTokens(user.id, user.email, user.organizationId);
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      await prisma.refreshToken.updateMany({
        where: { userId, token: refreshToken, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    } else {
      await prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return { success: true };
  }

  async setup2FA(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new BadRequestException('User not found');

    const secret = authenticator.generateSecret();
    const otpauth = authenticator.keyuri(user.email, this.config.get<string>('webauthn.rpName')!, secret);

    await prisma.twoFactorSecret.upsert({
      where: { userId_method: { userId, method: 'TOTP' } },
      create: { userId, method: 'TOTP', secret, isEnabled: false, backupCodes: [] },
      update: { secret, isEnabled: false },
    });

    const qrCode = await QRCode.toDataURL(otpauth);
    return { secret, qrCode, otpauth };
  }

  async verify2FA(userId: string, code: string) {
    const twoFactor = await prisma.twoFactorSecret.findUnique({
      where: { userId_method: { userId, method: 'TOTP' } },
    });
    if (!twoFactor?.secret) {
      throw new BadRequestException('2FA not initialized');
    }

    const valid = authenticator.verify({ token: code, secret: twoFactor.secret });
    if (!valid) {
      throw new BadRequestException('Invalid verification code');
    }

    const backupCodes = Array.from({ length: 8 }, () =>
      uuidv4().replace(/-/g, '').slice(0, 8).toUpperCase(),
    );

    await prisma.twoFactorSecret.update({
      where: { id: twoFactor.id },
      data: { isEnabled: true, backupCodes },
    });

    return { enabled: true, backupCodes };
  }

  async disable2FA(userId: string, code: string) {
    const twoFactor = await prisma.twoFactorSecret.findUnique({
      where: { userId_method: { userId, method: 'TOTP' } },
    });
    if (!twoFactor?.isEnabled || !twoFactor.secret) {
      throw new BadRequestException('2FA is not enabled');
    }

    const valid = authenticator.verify({ token: code, secret: twoFactor.secret });
    if (!valid) {
      throw new BadRequestException('Invalid verification code');
    }

    await prisma.twoFactorSecret.update({
      where: { id: twoFactor.id },
      data: { isEnabled: false, secret: null, backupCodes: [] },
    });

    return { enabled: false };
  }

  async getPasskeyRegistrationOptions(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { passkeyCredentials: true },
    });
    if (!user) throw new BadRequestException('User not found');

    const options = await generateRegistrationOptions({
      rpName: this.config.get<string>('webauthn.rpName')!,
      rpID: this.config.get<string>('webauthn.rpId')!,
      userName: user.email,
      userDisplayName: user.displayName || user.email,
      userID: Buffer.from(user.id),
      attestationType: 'none',
      excludeCredentials: user.passkeyCredentials.map((c) => ({
        id: c.credentialId,
        transports: c.transports as AuthenticatorTransport[],
      })),
    });

    pendingChallenges.set(userId, { challenge: options.challenge, userId, type: 'registration' });
    return options;
  }

  async verifyPasskeyRegistration(userId: string, response: RegistrationResponseJSON, name: string) {
    const pending = pendingChallenges.get(userId);
    if (!pending || pending.type !== 'registration') {
      throw new BadRequestException('No pending registration challenge');
    }

    const verification = await verifyRegistrationResponse({
      response,
      expectedChallenge: pending.challenge,
      expectedOrigin: this.config.get<string>('webauthn.origin')!,
      expectedRPID: this.config.get<string>('webauthn.rpId')!,
    });

    if (!verification.verified || !verification.registrationInfo) {
      throw new BadRequestException('Passkey verification failed');
    }

    const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;

    await prisma.passkeyCredential.create({
      data: {
        userId,
        credentialId: credential.id,
        publicKey: Buffer.from(credential.publicKey),
        counter: BigInt(credential.counter),
        deviceType: credentialDeviceType,
        backedUp: credentialBackedUp,
        transports: response.response.transports || [],
        name: name || 'Passkey',
      },
    });

    pendingChallenges.delete(userId);
    return { verified: true };
  }

  async getPasskeyAuthenticationOptions(email?: string) {
    let userId: string | undefined;
    let credentials: { id: string; transports: string[] }[] = [];

    if (email) {
      const user = await prisma.user.findUnique({
        where: { email },
        include: { passkeyCredentials: true },
      });
      if (!user) throw new BadRequestException('User not found');
      userId = user.id;
      credentials = user.passkeyCredentials.map((c) => ({
        id: c.credentialId,
        transports: c.transports,
      }));
    }

    const options = await generateAuthenticationOptions({
      rpID: this.config.get<string>('webauthn.rpId')!,
      allowCredentials: credentials.map((c) => ({
        id: c.id,
        transports: c.transports as AuthenticatorTransport[],
      })),
    });

    const key = userId || `anon-${uuidv4()}`;
    pendingChallenges.set(key, { challenge: options.challenge, userId, type: 'authentication' });
    return { options, sessionKey: key };
  }

  async verifyPasskeyAuthentication(sessionKey: string, response: AuthenticationResponseJSON) {
    const pending = pendingChallenges.get(sessionKey);
    if (!pending || pending.type !== 'authentication') {
      throw new BadRequestException('No pending authentication challenge');
    }

    const credential = await prisma.passkeyCredential.findUnique({
      where: { credentialId: response.id },
      include: { user: true },
    });
    if (!credential) {
      throw new BadRequestException('Passkey not found');
    }

    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: pending.challenge,
      expectedOrigin: this.config.get<string>('webauthn.origin')!,
      expectedRPID: this.config.get<string>('webauthn.rpId')!,
      credential: {
        id: credential.credentialId,
        publicKey: new Uint8Array(credential.publicKey),
        counter: Number(credential.counter),
        transports: credential.transports as AuthenticatorTransport[],
      },
    });

    if (!verification.verified) {
      throw new BadRequestException('Passkey authentication failed');
    }

    await prisma.passkeyCredential.update({
      where: { id: credential.id },
      data: {
        counter: BigInt(verification.authenticationInfo.newCounter),
        lastUsedAt: new Date(),
      },
    });

    pendingChallenges.delete(sessionKey);

    const user = credential.user;
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), lastActiveAt: new Date(), authProvider: 'PASSKEY' },
    });

    const tokens = await this.issueTokens(user.id, user.email, user.organizationId);
    return { ...tokens, user: this.sanitizeUser(user) };
  }

  async getUserFromPayload(payload: JwtPayload) {
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new UnauthorizedException('User not found');
    return this.sanitizeUser(user);
  }

  private async issueTokens(userId: string, email: string, organizationId: string | null): Promise<TokenPair> {
    const payload: JwtPayload = { sub: userId, email, organizationId: organizationId ?? undefined };
    const accessExpiresIn = this.config.get<string>('jwt.accessExpiresIn')!;
    const refreshExpiresIn = this.config.get<string>('jwt.refreshExpiresIn')!;

    const accessToken = this.jwtService.sign(payload, {
      secret: this.config.get<string>('jwt.accessSecret'),
      expiresIn: accessExpiresIn,
    });

    const refreshToken = uuidv4();
    const family = uuidv4();
    const refreshMs = this.parseExpiry(refreshExpiresIn);

    await prisma.refreshToken.create({
      data: {
        userId,
        token: refreshToken,
        family,
        expiresAt: new Date(Date.now() + refreshMs),
      },
    });

    const expiresIn = this.parseExpiry(accessExpiresIn) / 1000;
    return { accessToken, refreshToken, expiresIn };
  }

  private parseExpiry(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/);
    if (!match) return 15 * 60 * 1000;
    const value = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
    return value * (multipliers[unit] || 60000);
  }

  private async createDefaultEmailAccount(
    userId: string,
    email: string,
    firstName: string,
    lastName: string,
  ) {
    const account = await prisma.emailAccount.create({
      data: {
        userId,
        email,
        displayName: `${firstName} ${lastName}`,
        provider: 'IMAP',
        isPrimary: true,
        status: 'ACTIVE',
        smtpHost: this.config.get<string>('smtp.host'),
        smtpPort: this.config.get<number>('smtp.port'),
        smtpSecure: this.config.get<boolean>('smtp.secure'),
      },
    });

    await prisma.folder.createMany({
      data: SYSTEM_FOLDERS.map((f, i) => ({
        emailAccountId: account.id,
        name: f.name,
        type: f.type as 'INBOX' | 'SENT' | 'DRAFTS' | 'SPAM' | 'TRASH' | 'ARCHIVE' | 'STARRED' | 'IMPORTANT' | 'SNOOZED',
        sortOrder: i,
      })),
    });
  }

  private sanitizeUser(user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    displayName: string | null;
    avatarUrl: string | null;
    theme: string;
    locale: string;
    timezone: string;
    status: string;
    organizationId: string | null;
    createdAt: Date;
    passwordHash?: string | null;
  }) {
    const { passwordHash: _, ...rest } = user;
    return rest;
  }
}
