import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BusinessesService } from '../businesses/businesses.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VoiceService {
  private readonly apiKey: string;
  private readonly model: string;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly businesses: BusinessesService,
  ) {
    this.apiKey = this.config.get<string>('OPENAI_API_KEY') || '';
    this.model =
      this.config.get<string>('OPENAI_REALTIME_MODEL') ||
      'gpt-4o-realtime-preview';
  }

  async createEphemeralSession(userId: string, businessId: string) {
    const business = await this.businesses.assertAccess(userId, businessId);

    if (!this.apiKey) {
      throw new ServiceUnavailableException(
        'OPENAI_API_KEY no está configurada en el servidor.',
      );
    }

    const confirmedPrefs = await this.prisma.brandPreference.findMany({
      where: { businessId, status: 'CONFIRMED' },
      take: 15,
    });

    const instructions = [
      `Eres el asistente de voz y marketing de "${business.name}".`,
      business.tone ? `Tono: ${business.tone}.` : '',
      confirmedPrefs.length
        ? `Preferencias confirmadas: ${confirmedPrefs.map((p) => p.rule).join('; ')}.`
        : '',
      'Habla en español de forma clara y concisa. Nunca inventes precios ni datos.',
    ]
      .filter(Boolean)
      .join(' ');

    const response = await fetch(
      'https://api.openai.com/v1/realtime/sessions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          voice: 'alloy',
          instructions,
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new ServiceUnavailableException(
        `Error al crear sesión de voz Realtime: ${errorText}`,
      );
    }

    const session = await response.json();

    await this.prisma.aiUsageRecord.create({
      data: {
        businessId,
        userId,
        provider: 'openai',
        model: this.model,
        operation: 'voice_session_created',
        estimatedCostUsd: 0,
      },
    });

    return {
      model: this.model,
      businessId,
      session,
    };
  }
}
