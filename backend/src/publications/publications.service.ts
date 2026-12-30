import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { BusinessesService } from '../businesses/businesses.service';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import {
  CreatePublicationDto,
  CreateVideoUploadUrlDto,
  SchedulePublicationDto,
} from './dto/publication.dto';

@Injectable()
export class PublicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly businesses: BusinessesService,
    private readonly storage: StorageService,
  ) {}

  async createVideoUploadUrl(
    userId: string,
    businessId: string,
    dto: CreateVideoUploadUrlDto,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    const safeName = dto.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `businesses/${businessId}/videos/${randomUUID()}-${safeName}`;
    return this.storage.createUploadUrl(key, dto.mimeType);
  }

  async list(userId: string, businessId: string) {
    await this.businesses.assertAccess(userId, businessId);
    return this.prisma.publication.findMany({
      where: { businessId, deletedAt: null },
      include: { tasks: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(
    userId: string,
    businessId: string,
    dto: CreatePublicationDto,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    return this.prisma.publication.create({
      data: {
        businessId,
        authorId: userId,
        title: dto.title,
        caption: dto.caption,
        hashtags: dto.hashtags || [],
        mediaKind: dto.mediaKind || 'IMAGE',
        mediaUrl: dto.mediaUrl,
        mediaR2Key: dto.mediaR2Key,
        platforms: dto.platforms,
        status: 'DRAFT',
      },
    });
  }

  async schedule(
    userId: string,
    businessId: string,
    publicationId: string,
    dto: SchedulePublicationDto,
  ) {
    await this.businesses.assertAccess(userId, businessId);
    const pub = await this.prisma.publication.findFirst({
      where: { id: publicationId, businessId, deletedAt: null },
    });
    if (!pub) throw new NotFoundException('Publicación no encontrada');

    const scheduledFor = new Date(dto.scheduledForUtc);

    const tasks = await Promise.all(
      pub.platforms.map((platform) => {
        const idempotencyKey = `${pub.id}:${platform}:${scheduledFor.toISOString()}`;
        return this.prisma.scheduledTask.upsert({
          where: { idempotencyKey },
          update: { scheduledFor, status: 'PENDING' },
          create: {
            businessId,
            publicationId: pub.id,
            platform,
            idempotencyKey,
            scheduledFor,
            status: 'PENDING',
          },
        });
      }),
    );

    const updated = await this.prisma.publication.update({
      where: { id: pub.id },
      data: { status: 'SCHEDULED', scheduledFor },
    });

    return {
      publication: updated,
      tasks,
      note: 'Listo para despachar vía Upstash QStash cuando se configuren credenciales.',
    };
  }
}
