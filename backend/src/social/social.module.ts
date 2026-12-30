import { Module } from '@nestjs/common';
import { BusinessesModule } from '../businesses/businesses.module';
import { SocialController } from './social.controller';
import { SocialService } from './social.service';

@Module({
  imports: [BusinessesModule],
  controllers: [SocialController],
  providers: [SocialService],
})
export class SocialModule {}
