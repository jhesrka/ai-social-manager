import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  CreatePublicationDto,
  CreateVideoUploadUrlDto,
  SchedulePublicationDto,
} from './dto/publication.dto';
import { PublicationsService } from './publications.service';

@UseGuards(JwtAuthGuard)
@Controller('businesses/:businessId/publications')
export class PublicationsController {
  constructor(private readonly publicationsService: PublicationsService) {}

  @Post('video-upload-url')
  createVideoUploadUrl(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body() dto: CreateVideoUploadUrlDto,
  ) {
    return this.publicationsService.createVideoUploadUrl(
      req.user.userId,
      businessId,
      dto,
    );
  }

  @Get()
  list(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
  ) {
    return this.publicationsService.list(req.user.userId, businessId);
  }

  @Post()
  create(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body() dto: CreatePublicationDto,
  ) {
    return this.publicationsService.create(req.user.userId, businessId, dto);
  }

  @Post(':publicationId/schedule')
  schedule(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Param('publicationId') publicationId: string,
    @Body() dto: SchedulePublicationDto,
  ) {
    return this.publicationsService.schedule(
      req.user.userId,
      businessId,
      publicationId,
      dto,
    );
  }
}
