import { Module } from '@nestjs/common';
import { BusinessesModule } from '../businesses/businesses.module';
import { PublicationsController } from './publications.controller';
import { PublicationsService } from './publications.service';

@Module({
  imports: [BusinessesModule],
  controllers: [PublicationsController],
  providers: [PublicationsService],
})
export class PublicationsModule {}
