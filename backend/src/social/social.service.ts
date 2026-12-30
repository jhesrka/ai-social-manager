import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SocialProvider } from '@prisma/client';
import { createCipheriv, createHash, randomBytes } from 'crypto';
import { BusinessesService } from '../businesses/businesses.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SocialService {
  private readonly encryptionKey: Buffer;

  constructor(
    private readonly prisma: PrismaService,
    private readonly businesses: BusinessesService,
    private readonly config: ConfigService,
  ) {
    const raw =
      this.config.get<string>('ENCRYPTION_KEY') || 'dev-encryption-key-change';
    this.encryptionKey = createHash('sha256').update(raw).digest();
  }

  private encryptToken(plainToken: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.encryptionKey, iv);
    const encrypted = Buffer.concat([
      cipher.update(plainToken, 'utf8'),
      cipher.final(),
    ]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
  }

  async listAccounts(userId: string, businessId: string) {
    await this.businesses.assertAccess(userId, businessId);
    return this.prisma.socialAccount.findMany({
      where: { businessId },
      select: {
        id: true,
        businessId: true,
        provider: true,
        externalAccountId: true,
        name: true,
        permissions: true,
        status: true,
        lastVerifiedAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async connectAccount(
    userId: string,
    businessId: string,
    payload: {
      provider: SocialProvider;
      externalAccountId: string;
      name: string;
      accessToken: string;
      permissions?: string[];
      expiresAt?: string;
    },
  ) {
    await this.businesses.assertAccess(userId, businessId);
    const encryptedToken = this.encryptToken(payload.accessToken);

    return this.prisma.socialAccount.upsert({
      where: {
        businessId_provider_externalAccountId: {
          businessId,
          provider: payload.provider,
          externalAccountId: payload.externalAccountId,
        },
      },
      update: {
        name: payload.name,
        permissions: payload.permissions || [],
        status: 'CONNECTED',
        lastVerifiedAt: new Date(),
        token: {
          upsert: {
            create: {
              encryptedToken,
              expiresAt: payload.expiresAt ? new Date(payload.expiresAt) : null,
            },
            update: {
              encryptedToken,
              expiresAt: payload.expiresAt ? new Date(payload.expiresAt) : null,
            },
          },
        },
      },
      create: {
        businessId,
        provider: payload.provider,
        externalAccountId: payload.externalAccountId,
        name: payload.name,
        permissions: payload.permissions || [],
        status: 'CONNECTED',
        lastVerifiedAt: new Date(),
        token: {
          create: {
            encryptedToken,
            expiresAt: payload.expiresAt ? new Date(payload.expiresAt) : null,
          },
        },
      },
      select: {
        id: true,
        provider: true,
        externalAccountId: true,
        name: true,
        status: true,
        lastVerifiedAt: true,
      },
    });
  }

  async disconnectAccount(
    userId: string,
    businessId: string,
    accountId: string,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    const acc = await this.prisma.socialAccount.findFirst({
      where: { id: accountId, businessId },
    });
    if (!acc) throw new NotFoundException('Cuenta social no encontrada');
    await this.prisma.socialAccount.delete({ where: { id: accountId } });
    return { disconnected: true, id: accountId };
  }
}
