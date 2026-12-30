import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SettingsService } from './settings.service';

@UseGuards(JwtAuthGuard)
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('status')
  getStatus() {
    return this.settingsService.getStatus();
  }

  @Patch()
  updateSettings(
    @Req() req: { user: { userId: string; role: string } },
    @Body() body: { values: Record<string, string> },
  ) {
    return this.settingsService.updateSettings(
      req.user.userId,
      req.user.role,
      body.values || {},
    );
  }
}
