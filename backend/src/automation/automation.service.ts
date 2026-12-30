import { Injectable, NotFoundException } from '@nestjs/common';
import { MediaKind, SocialProvider } from '@prisma/client';
import { BusinessesService } from '../businesses/businesses.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AutomationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly businesses: BusinessesService,
  ) {}

  async getOverview(userId: string, businessId: string) {
    await this.businesses.assertAccess(userId, businessId);
    const [campaigns, rules, notifications] = await Promise.all([
      this.prisma.contentCampaign.findMany({
        where: { businessId },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.automationRule.findMany({
        where: { businessId },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.findMany({
        where: { businessId },
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
    ]);
    return { campaigns, rules, notifications };
  }

  async createCampaign(
    userId: string,
    businessId: string,
    body: {
      name: string;
      objective?: string;
      frequency: string;
      platforms: string[];
      startDate: string;
      endDate: string;
    },
  ) {
    await this.businesses.assertAccess(userId, businessId);
    return this.prisma.contentCampaign.create({
      data: {
        businessId,
        name: body.name,
        objective: body.objective,
        frequency: body.frequency,
        platforms: body.platforms,
        startDate: new Date(body.startDate),
        endDate: new Date(body.endDate),
      },
    });
  }

  async setRule(
    userId: string,
    businessId: string,
    body: {
      platform: SocialProvider;
      mediaKind: MediaKind;
      autoPublish: boolean;
      allowLogoOverlay?: boolean;
      isPaused?: boolean;
    },
  ) {
    await this.businesses.assertAccess(userId, businessId);
    // TikTok: por política nunca aplicar logo automático en videos
    const allowLogoOverlay =
      body.platform === 'TIKTOK' && body.mediaKind === 'OWN_VIDEO'
        ? false
        : body.allowLogoOverlay ?? true;

    return this.prisma.automationRule.upsert({
      where: {
        businessId_platform_mediaKind: {
          businessId,
          platform: body.platform,
          mediaKind: body.mediaKind,
        },
      },
      update: {
        autoPublish: body.autoPublish,
        allowLogoOverlay,
        isPaused: body.isPaused ?? false,
        activatedBy: userId,
      },
      create: {
        businessId,
        platform: body.platform,
        mediaKind: body.mediaKind,
        autoPublish: body.autoPublish,
        allowLogoOverlay,
        isPaused: body.isPaused ?? false,
        activatedBy: userId,
      },
    });
  }

  async toggleCampaignPause(
    userId: string,
    businessId: string,
    campaignId: string,
    isPaused: boolean,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    const camp = await this.prisma.contentCampaign.findFirst({
      where: { id: campaignId, businessId },
    });
    if (!camp) throw new NotFoundException('Campaña no encontrada');
    return this.prisma.contentCampaign.update({
      where: { id: campaignId },
      data: { isPaused },
    });
  }
}
