import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BusinessRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBusinessDto, UpdateBusinessDto } from './dto/business.dto';

@Injectable()
export class BusinessesService {
  constructor(private readonly prisma: PrismaService) {}

  async assertAccess(userId: string, businessId: string) {
    const member = await this.prisma.businessMember.findUnique({
      where: { userId_businessId: { userId, businessId } },
      include: { business: true },
    });

    if (!member || member.business.deletedAt) {
      throw new ForbiddenException('No tienes acceso a este negocio');
    }

    return member.business;
  }

  async findAllForUser(userId: string) {
    const memberships = await this.prisma.businessMember.findMany({
      where: {
        userId,
        business: { deletedAt: null },
      },
      include: {
        business: {
          include: {
            identity: true,
            _count: { select: { assets: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return memberships.map((m) => ({
      ...m.business,
      memberRole: m.role,
    }));
  }

  async findOne(userId: string, businessId: string) {
    await this.assertAccess(userId, businessId);
    const business = await this.prisma.business.findUnique({
      where: { id: businessId },
      include: {
        identity: true,
        assets: { where: { deletedAt: null }, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!business) throw new NotFoundException('Negocio no encontrado');
    return business;
  }

  async create(userId: string, dto: CreateBusinessDto) {
    return this.prisma.business.create({
      data: {
        ...dto,
        timezone: dto.timezone || 'America/Guayaquil',
        members: {
          create: { userId, role: BusinessRole.OWNER },
        },
        identity: {
          create: {},
        },
      },
      include: { identity: true },
    });
  }

  async update(userId: string, businessId: string, dto: UpdateBusinessDto) {
    await this.assertAccess(userId, businessId);
    return this.prisma.business.update({
      where: { id: businessId },
      data: dto,
      include: { identity: true },
    });
  }

  async remove(userId: string, businessId: string) {
    await this.assertAccess(userId, businessId);
    return this.prisma.business.update({
      where: { id: businessId },
      data: { deletedAt: new Date() },
    });
  }
}
