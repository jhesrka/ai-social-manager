import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { MediaKind, SocialProvider } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AutomationService } from './automation.service';

@UseGuards(JwtAuthGuard)
@Controller('businesses/:businessId/automation')
export class AutomationController {
  constructor(private readonly automationService: AutomationService) {}

  @Get()
  getOverview(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
  ) {
    return this.automationService.getOverview(req.user.userId, businessId);
  }

  @Post('campaigns')
  createCampaign(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body()
    body: {
      name: string;
      objective?: string;
      frequency: string;
      platforms: string[];
      startDate: string;
      endDate: string;
    },
  ) {
    return this.automationService.createCampaign(
      req.user.userId,
      businessId,
      body,
    );
  }

  @Patch('campaigns/:campaignId/pause')
  toggleCampaignPause(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Param('campaignId') campaignId: string,
    @Body() body: { isPaused: boolean },
  ) {
    return this.automationService.toggleCampaignPause(
      req.user.userId,
      businessId,
      campaignId,
      body.isPaused,
    );
  }

  @Post('rules')
  setRule(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body()
    body: {
      platform: SocialProvider;
      mediaKind: MediaKind;
      autoPublish: boolean;
      allowLogoOverlay?: boolean;
      isPaused?: boolean;
    },
  ) {
    return this.automationService.setRule(req.user.userId, businessId, body);
  }
}
