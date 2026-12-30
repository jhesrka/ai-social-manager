import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      service: 'ai-social-manager-backend',
      timestamp: new Date().toISOString(),
    };
  }
}
