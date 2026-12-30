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
import { AiService } from './ai.service';
import { ChatMessageDto } from './dto/ai.dto';

@UseGuards(JwtAuthGuard)
@Controller('businesses/:businessId/ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('conversations')
  listConversations(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
  ) {
    return this.aiService.listConversations(req.user.userId, businessId);
  }

  @Post('chat')
  chat(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
    @Body() dto: ChatMessageDto,
  ) {
    return this.aiService.chat(req.user.userId, businessId, dto);
  }

  @Get('usage')
  getUsageSummary(
    @Req() req: { user: { userId: string } },
    @Param('businessId') businessId: string,
  ) {
    return this.aiService.getUsageSummary(req.user.userId, businessId);
  }
}
