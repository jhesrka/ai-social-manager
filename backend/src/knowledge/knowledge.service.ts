import { Injectable, NotFoundException } from '@nestjs/common';
import { PreferenceStatus } from '@prisma/client';
import { BusinessesService } from '../businesses/businesses.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateGuidelineDto,
  CreatePreferenceDto,
  CreateProductDto,
  DecidePreferenceDto,
} from './dto/knowledge.dto';

@Injectable()
export class KnowledgeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly businesses: BusinessesService,
  ) {}

  async getOverview(userId: string, businessId: string) {
    await this.businesses.assertAccess(userId, businessId);
    const [products, guidelines, preferences, references] = await Promise.all([
      this.prisma.businessProduct.findMany({
        where: { businessId, deletedAt: null },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.brandGuideline.findMany({
        where: { businessId },
        orderBy: { version: 'desc' },
      }),
      this.prisma.brandPreference.findMany({
        where: { businessId },
        include: { history: { orderBy: { createdAt: 'desc' } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.brandAsset.findMany({
        where: {
          businessId,
          type: 'BRAND_REFERENCE',
          deletedAt: null,
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return { products, guidelines, preferences, references };
  }

  async addProduct(
    userId: string,
    businessId: string,
    dto: CreateProductDto,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    return this.prisma.businessProduct.create({
      data: { businessId, ...dto },
    });
  }

  async addGuideline(
    userId: string,
    businessId: string,
    dto: CreateGuidelineDto,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    const latest = await this.prisma.brandGuideline.findFirst({
      where: { businessId },
      orderBy: { version: 'desc' },
    });
    const nextVersion = (latest?.version || 0) + 1;

    await this.prisma.brandGuideline.updateMany({
      where: { businessId, isActive: true },
      data: { isActive: false },
    });

    return this.prisma.brandGuideline.create({
      data: {
        businessId,
        version: nextVersion,
        title: dto.title,
        content: dto.content,
        isActive: true,
        createdBy: userId,
      },
    });
  }

  async proposePreference(
    userId: string,
    businessId: string,
    dto: CreatePreferenceDto,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    const status =
      dto.status === PreferenceStatus.TEMPORARY
        ? PreferenceStatus.TEMPORARY
        : PreferenceStatus.PROPOSED;

    return this.prisma.brandPreference.create({
      data: {
        businessId,
        scope: dto.scope,
        status,
        rule: dto.rule,
        source: dto.source || 'user',
        proposedBy: userId,
        history: {
          create: {
            newRule: dto.rule,
            status,
            changedBy: userId,
          },
        },
      },
      include: { history: true },
    });
  }

  async decidePreference(
    userId: string,
    businessId: string,
    preferenceId: string,
    dto: DecidePreferenceDto,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    const current = await this.prisma.brandPreference.findFirst({
      where: { id: preferenceId, businessId },
    });
    if (!current) {
      throw new NotFoundException('Preferencia no encontrada en este negocio');
    }

    const updatedRule = dto.rule?.trim() || current.rule;
    return this.prisma.brandPreference.update({
      where: { id: preferenceId },
      data: {
        rule: updatedRule,
        status: dto.status,
        decidedBy: userId,
        decidedAt: new Date(),
        version: { increment: 1 },
        history: {
          create: {
            previousRule: current.rule,
            newRule: updatedRule,
            status: dto.status,
            changedBy: userId,
          },
        },
      },
      include: { history: { orderBy: { createdAt: 'desc' } } },
    });
  }
}
