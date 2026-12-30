import { Controller, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { VoiceService } from './voice.service';

@UseGuards(JwtAuthGuard)
@Controller('businesses/:businessId/voice')
export class VoiceController {
  constructor(private readonly voiceService: VoiceService) {}

  @Post('session')
  createSession(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
  ) {
    return this.voiceService.createEphemeralSession(
      req.user.userId,
      businessId,
    );
  }
}
