import { Body, Controller, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GenerateImageDto } from './dto/image.dto';
import { ImagesService } from './images.service';

@UseGuards(JwtAuthGuard)
@Controller('businesses/:businessId/images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post('generate')
  generate(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body() dto: GenerateImageDto,
  ) {
    return this.imagesService.generate(req.user.userId, businessId, dto);
  }
}
