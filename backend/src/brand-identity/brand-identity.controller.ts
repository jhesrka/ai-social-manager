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
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BrandIdentityService } from './brand-identity.service';
import {
  CreateUploadUrlDto,
  RegisterBrandAssetDto,
  UpdateBrandIdentityDto,
} from './dto/brand-identity.dto';

@UseGuards(JwtAuthGuard)
@Controller('businesses/:businessId/brand')
export class BrandIdentityController {
  constructor(private readonly brandService: BrandIdentityService) {}

  @Get()
  getIdentity(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
  ) {
    return this.brandService.getIdentity(req.user.userId, businessId);
  }

  @Patch()
  updateIdentity(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body() dto: UpdateBrandIdentityDto,
  ) {
    return this.brandService.updateIdentity(req.user.userId, businessId, dto);
  }

  @Post('assets/upload-url')
  createUploadUrl(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body() dto: CreateUploadUrlDto,
  ) {
    return this.brandService.createUploadUrl(req.user.userId, businessId, dto);
  }

  @Post('assets')
  registerAsset(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body() dto: RegisterBrandAssetDto,
  ) {
    return this.brandService.registerAsset(req.user.userId, businessId, dto);
  }
}
