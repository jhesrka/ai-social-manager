import { Module } from '@nestjs/common';
import { BusinessesModule } from '../businesses/businesses.module';
import { BrandIdentityController } from './brand-identity.controller';
import { BrandIdentityService } from './brand-identity.service';

@Module({
  imports: [BusinessesModule],
  controllers: [BrandIdentityController],
  providers: [BrandIdentityService],
})
export class BrandIdentityModule {}
