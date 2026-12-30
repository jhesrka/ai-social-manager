import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BusinessesService } from '../businesses/businesses.service';
import { PrismaService } from '../prisma/prisma.service';
import { ChatMessageDto } from './dto/ai.dto';

@Injectable()
export class AiService {
  private readonly apiKey: string;
  private readonly model: string;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly businesses: BusinessesService,
  ) {
    this.apiKey = this.config.get<string>('OPENAI_API_KEY') || '';
    this.model = this.config.get<string>('OPENAI_TEXT_MODEL') || 'gpt-4o-mini';
  }

  async listConversations(userId: string, businessId: string) {
    await this.businesses.assertAccess(userId, businessId);
    return this.prisma.aiConversation.findMany({
      where: { businessId, userId, deletedAt: null },
      orderBy: { updatedAt: 'desc' },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
  }

  async chat(userId: string, businessId: string, dto: ChatMessageDto) {
    const business = await this.businesses.assertAccess(userId, businessId);

    if (!this.apiKey) {
      throw new ServiceUnavailableException(
        'OPENAI_API_KEY no está configurada en el servidor.',
      );
    }

    const [guideline, confirmedPrefs, products] = await Promise.all([
      this.prisma.brandGuideline.findFirst({
        where: { businessId, isActive: true },
        orderBy: { version: 'desc' },
      }),
      this.prisma.brandPreference.findMany({
        where: { businessId, status: 'CONFIRMED' },
      }),
      this.prisma.businessProduct.findMany({
        where: { businessId, deletedAt: null, isActive: true },
        take: 20,
      }),
    ]);

    const conversation = dto.conversationId
      ? await this.prisma.aiConversation.findFirst({
          where: { id: dto.conversationId, businessId, userId },
        })
      : null;

    const activeConversation =
      conversation ||
      (await this.prisma.aiConversation.create({
        data: {
          businessId,
          userId,
          title: dto.message.slice(0, 60),
        },
      }));

    await this.prisma.aiMessage.create({
      data: {
        conversationId: activeConversation.id,
        role: 'user',
        content: dto.message,
      },
    });

    const recentMessages = await this.prisma.aiMessage.findMany({
      where: { conversationId: activeConversation.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const systemPrompt = [
      `Eres el asistente de marketing de "${business.name}".`,
      business.description ? `Descripción: ${business.description}` : '',
      business.tone ? `Tono: ${business.tone}` : '',
      guideline ? `Instrucciones permanentes (v${guideline.version}): ${guideline.content}` : '',
      confirmedPrefs.length
        ? `Preferencias confirmadas:\n- ${confirmedPrefs.map((p) => p.rule).join('\n- ')}`
        : '',
      products.length
        ? `Productos/servicios:\n- ${products.map((p) => `${p.name}${p.price ? ` ($${p.price})` : ''}`).join('\n- ')}`
        : '',
      'No inventes precios ni datos no proporcionados. Responde en español.',
    ]
      .filter(Boolean)
      .join('\n\n');

    await this.prisma.aiToolExecution.create({
      data: {
        businessId,
        userId,
        toolName: 'consultar_conocimiento',
        inputJson: { businessId },
        outputJson: {
          hasGuideline: Boolean(guideline),
          confirmedPrefsCount: confirmedPrefs.length,
          productsCount: products.length,
        },
      },
    });

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          ...recentMessages.reverse().map((m) => ({
            role: m.role,
            content: m.content,
          })),
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ServiceUnavailableException(
        `Error al llamar OpenAI API: ${errorText}`,
      );
    }

    const result = await response.json();
    const reply =
      result?.choices?.[0]?.message?.content ||
      'No se recibió respuesta del modelo.';
    const inputTokens = Number(result?.usage?.prompt_tokens || 0);
    const outputTokens = Number(result?.usage?.completion_tokens || 0);

    const savedAssistantMsg = await this.prisma.aiMessage.create({
      data: {
        conversationId: activeConversation.id,
        role: 'assistant',
        content: reply,
      },
    });

    await this.prisma.aiUsageRecord.create({
      data: {
        businessId,
        userId,
        provider: 'openai',
        model: this.model,
        operation: 'text_chat',
        inputTokens,
        outputTokens,
        estimatedCostUsd: 0,
      },
    });

    return {
      conversationId: activeConversation.id,
      message: savedAssistantMsg,
      usage: { inputTokens, outputTokens, model: this.model },
    };
  }

  async getUsageSummary(userId: string, businessId: string) {
    await this.businesses.assertAccess(userId, businessId);
    const agg = await this.prisma.aiUsageRecord.aggregate({
      where: { businessId },
      _sum: { inputTokens: true, outputTokens: true, estimatedCostUsd: true },
      _count: { id: true },
    });
    return {
      operations: agg._count.id,
      inputTokens: agg._sum.inputTokens || 0,
      outputTokens: agg._sum.outputTokens || 0,
      estimatedCostUsd: agg._sum.estimatedCostUsd || 0,
    };
  }
}
