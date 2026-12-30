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
import {
  CreateGuidelineDto,
  CreatePreferenceDto,
  CreateProductDto,
  DecidePreferenceDto,
} from './dto/knowledge.dto';
import { KnowledgeService } from './knowledge.service';

@UseGuards(JwtAuthGuard)
@Controller('businesses/:businessId/knowledge')
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  @Get()
  getOverview(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
  ) {
    return this.knowledgeService.getOverview(req.user.userId, businessId);
  }

  @Post('products')
  addProduct(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body() dto: CreateProductDto,
  ) {
    return this.knowledgeService.addProduct(req.user.userId, businessId, dto);
  }

  @Post('guidelines')
  addGuideline(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body() dto: CreateGuidelineDto,
  ) {
    return this.knowledgeService.addGuideline(req.user.userId, businessId, dto);
  }

  @Post('preferences')
  proposePreference(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body() dto: CreatePreferenceDto,
  ) {
    return this.knowledgeService.proposePreference(
      req.user.userId,
      businessId,
      dto,
    );
  }

  @Patch('preferences/:preferenceId')
  decidePreference(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Param('preferenceId') preferenceId: string,
    @Body() dto: DecidePreferenceDto,
  ) {
    return this.knowledgeService.decidePreference(
      req.user.userId,
      businessId,
      preferenceId,
      dto,
    );
  }
}
