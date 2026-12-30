import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { BusinessesService } from '../businesses/businesses.service';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import {
  CreateUploadUrlDto,
  RegisterBrandAssetDto,
  UpdateBrandIdentityDto,
} from './dto/brand-identity.dto';

@Injectable()
export class BrandIdentityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly businesses: BusinessesService,
    private readonly storage: StorageService,
  ) {}

  async getIdentity(userId: string, businessId: string) {
    await this.businesses.assertAccess(userId, businessId);
    const identity = await this.prisma.brandIdentity.findUnique({
      where: { businessId },
    });
    const assets = await this.prisma.brandAsset.findMany({
      where: { businessId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return { identity, assets };
  }

  async updateIdentity(
    userId: string,
    businessId: string,
    dto: UpdateBrandIdentityDto,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    return this.prisma.brandIdentity.upsert({
      where: { businessId },
      update: dto,
      create: { businessId, ...dto },
    });
  }

  async createUploadUrl(
    userId: string,
    businessId: string,
    dto: CreateUploadUrlDto,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    const safeName = dto.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `businesses/${businessId}/brand/${dto.type.toLowerCase()}/${randomUUID()}-${safeName}`;
    return this.storage.createUploadUrl(key, dto.mimeType);
  }

  async registerAsset(
    userId: string,
    businessId: string,
    dto: RegisterBrandAssetDto,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    return this.prisma.brandAsset.create({
      data: {
        businessId,
        type: dto.type,
        name: dto.name,
        r2Key: dto.r2Key,
        url: dto.url,
        mimeType: dto.mimeType,
        sizeBytes: dto.sizeBytes,
        tags: dto.tags || [],
      },
    });
  }
}
