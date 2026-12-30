import { Module } from '@nestjs/common';
import { BusinessesModule } from '../businesses/businesses.module';
import { AutomationController } from './automation.controller';
import { AutomationService } from './automation.service';

@Module({
  imports: [BusinessesModule],
  controllers: [AutomationController],
  providers: [AutomationService],
})
export class AutomationModule {}
