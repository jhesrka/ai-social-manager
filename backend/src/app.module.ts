import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { BusinessesModule } from './businesses/businesses.module';
import { StorageModule } from './storage/storage.module';
import { BrandIdentityModule } from './brand-identity/brand-identity.module';
import { KnowledgeModule } from './knowledge/knowledge.module';
import { AiModule } from './ai/ai.module';
import { ImagesModule } from './images/images.module';
import { VoiceModule } from './voice/voice.module';
import { PublicationsModule } from './publications/publications.module';
import { SocialModule } from './social/social.module';
import { AutomationModule } from './automation/automation.module';
import { SettingsModule } from './settings/settings.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    SettingsModule,
    AuthModule,
    BusinessesModule,
    StorageModule,
    BrandIdentityModule,
    KnowledgeModule,
    AiModule,
    ImagesModule,
    VoiceModule,
    PublicationsModule,
    SocialModule,
    AutomationModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
