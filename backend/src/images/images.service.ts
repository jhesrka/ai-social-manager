import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BusinessesService } from '../businesses/businesses.service';
import { PrismaService } from '../prisma/prisma.service';
import { GenerateImageDto } from './dto/image.dto';

const FORMAT_TO_OPENAI_SIZE: Record<GenerateImageDto['format'], string> = {
  '1080x1080': '1024x1024',
  '1080x1350': '1024x1536',
  '1080x1920': '1024x1536',
  '1200x630': '1536x1024',
};

@Injectable()
export class ImagesService {
  private readonly apiKey: string;
  private readonly model: string;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly businesses: BusinessesService,
  ) {
    this.apiKey = this.config.get<string>('OPENAI_API_KEY') || '';
    this.model = this.config.get<string>('OPENAI_IMAGE_MODEL') || 'gpt-image-1';
  }

  async generate(userId: string, businessId: string, dto: GenerateImageDto) {
    const business = await this.businesses.assertAccess(userId, businessId);

    if (!this.apiKey) {
      throw new ServiceUnavailableException(
        'OPENAI_API_KEY no está configurada en el servidor.',
      );
    }

    const logo = await this.prisma.brandAsset.findFirst({
      where: {
        businessId,
        type: 'LOGO_PRIMARY',
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });

    const effectivePrompt = [
      dto.prompt,
      `Marca: ${business.name}.`,
      'NO dibujar ni inventar logos ni marcas de agua en la imagen; dejar espacio limpio para composición posterior del logo original.',
    ].join(' ');

    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        prompt: effectivePrompt,
        size: FORMAT_TO_OPENAI_SIZE[dto.format],
        n: 1,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ServiceUnavailableException(
        `Error al generar imagen en OpenAI: ${errorText}`,
      );
    }

    const result = await response.json();
    const imageItem = result?.data?.[0];

    await this.prisma.aiUsageRecord.create({
      data: {
        businessId,
        userId,
        provider: 'openai',
        model: this.model,
        operation: 'image_generation',
        estimatedCostUsd: 0,
      },
    });

    return {
      format: dto.format,
      model: this.model,
      effectivePrompt,
      image: imageItem,
      logoOverlay:
        dto.composeLogo !== false && logo
          ? {
              logoAssetId: logo.id,
              logoUrl: logo.url,
              position: dto.logoPosition || 'bottom-right',
              note: 'Componer logo original en post-procesado sin redibujarlo con IA.',
            }
          : null,
    };
  }
}
