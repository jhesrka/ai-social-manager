import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { SocialProvider } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SocialService } from './social.service';

@UseGuards(JwtAuthGuard)
@Controller('businesses/:businessId/social')
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  @Get('accounts')
  listAccounts(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
  ) {
    return this.socialService.listAccounts(req.user.userId, businessId);
  }

  @Post('accounts')
  connectAccount(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body()
    body: {
      provider: SocialProvider;
      externalAccountId: string;
      name: string;
      accessToken: string;
      permissions?: string[];
      expiresAt?: string;
    },
  ) {
    return this.socialService.connectAccount(req.user.userId, businessId, body);
  }

  @Delete('accounts/:accountId')
  disconnectAccount(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Param('accountId') accountId: string,
  ) {
    return this.socialService.disconnectAccount(
      req.user.userId,
      businessId,
      accountId,
    );
  }
}
