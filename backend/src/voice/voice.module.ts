import { Module } from '@nestjs/common';
import { BusinessesModule } from '../businesses/businesses.module';
import { VoiceController } from './voice.controller';
import { VoiceService } from './voice.service';

@Module({
  imports: [BusinessesModule],
  controllers: [VoiceController],
  providers: [VoiceService],
})
export class VoiceModule {}
