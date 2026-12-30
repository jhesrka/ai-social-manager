import { IsOptional, IsString, MinLength } from 'class-validator';

export class ChatMessageDto {
  @IsOptional()
  @IsString()
  conversationId?: string;

  @IsString()
  @MinLength(1)
  message: string;
}
