import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

export const ALLOWED_SETTING_KEYS = [
  'OPENAI_API_KEY',
  'OPENAI_TEXT_MODEL',
  'OPENAI_IMAGE_MODEL',
  'OPENAI_REALTIME_MODEL',
  'R2_ACCOUNT_ID',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_BUCKET',
  'R2_PUBLIC_URL',
  'QSTASH_URL',
  'QSTASH_TOKEN',
  'QSTASH_CURRENT_SIGNING_KEY',
  'QSTASH_NEXT_SIGNING_KEY',
  'META_APP_ID',
  'META_APP_SECRET',
  'TIKTOK_CLIENT_KEY',
  'TIKTOK_CLIENT_SECRET',
] as const;

export type SettingKey = (typeof ALLOWED_SETTING_KEYS)[number];

@Injectable()
export class SettingsService {
  private readonly encryptionKey: Buffer;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    const raw =
      this.config.get<string>('ENCRYPTION_KEY') || 'dev-encryption-key-change';
    this.encryptionKey = createHash('sha256').update(raw).digest();
  }

  private encrypt(plain: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.encryptionKey, iv);
    const encrypted = Buffer.concat([
      cipher.update(plain, 'utf8'),
      cipher.final(),
    ]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
  }

  private decrypt(payload: string): string {
    const [ivHex, tagHex, dataHex] = payload.split(':');
    const decipher = createDecipheriv(
      'aes-256-gcm',
      this.encryptionKey,
      Buffer.from(ivHex, 'hex'),
    );
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  }

  async getSetting(key: SettingKey): Promise<string> {
    const record = await this.prisma.systemSetting.findUnique({ where: { key } });
    if (record) {
      return this.decrypt(record.encryptedValue);
    }
    return this.config.get<string>(key) || '';
  }

  async getStatus() {
    const records = await this.prisma.systemSetting.findMany({
      select: { key: true, updatedAt: true },
    });
    const dbMap = new Map(records.map((r) => [r.key, r.updatedAt]));

    const keys = ALLOWED_SETTING_KEYS.map((key) => {
      const inDb = dbMap.has(key);
      const inEnv = Boolean(this.config.get<string>(key));
      return {
        key,
        configured: inDb || inEnv,
        source: inDb ? 'database' : inEnv ? 'env' : 'missing',
        updatedAt: dbMap.get(key) || null,
      };
    });

    return { keys };
  }

  async updateSettings(
    userId: string,
    role: string,
    values: Record<string, string>,
  ) {
    if (role !== 'ADMIN') {
      throw new ForbiddenException(
        'Solo el administrador principal puede actualizar configuraciones del sistema',
      );
    }

    const allowed = new Set<string>(ALLOWED_SETTING_KEYS);
    const updated: string[] = [];

    for (const [key, rawValue] of Object.entries(values)) {
      if (!allowed.has(key)) continue;
      const trimmed = (rawValue || '').trim();
      if (!trimmed) continue;

      await this.prisma.systemSetting.upsert({
        where: { key },
        update: {
          encryptedValue: this.encrypt(trimmed),
          updatedBy: userId,
        },
        create: {
          key,
          encryptedValue: this.encrypt(trimmed),
          isSecret: true,
          updatedBy: userId,
        },
      });
      updated.push(key);
    }

    return { updated, status: await this.getStatus() };
  }
}
