import { Module } from '@nestjs/common';
import { BusinessesModule } from '../businesses/businesses.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';

@Module({
  imports: [BusinessesModule],
  controllers: [AiController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
