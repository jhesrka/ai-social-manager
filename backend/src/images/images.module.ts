import { Module } from '@nestjs/common';
import { BusinessesModule } from '../businesses/businesses.module';
import { ImagesController } from './images.controller';
import { ImagesService } from './images.service';

@Module({
  imports: [BusinessesModule],
  controllers: [ImagesController],
  providers: [ImagesService],
})
export class ImagesModule {}
