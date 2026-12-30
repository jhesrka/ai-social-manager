import { PreferenceScope, PreferenceStatus } from '@prisma/client';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsString()
  promotion?: string;
}

export class CreateGuidelineDto {
  @IsString()
  @MinLength(2)
  title: string;

  @IsString()
  @MinLength(5)
  content: string;
}

export class CreatePreferenceDto {
  @IsEnum(PreferenceScope)
  scope: PreferenceScope;

  @IsString()
  @MinLength(5)
  rule: string;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsEnum(PreferenceStatus)
  status?: PreferenceStatus;
}

export class DecidePreferenceDto {
  @IsEnum(PreferenceStatus)
  status: PreferenceStatus;

  @IsOptional()
  @IsString()
  rule?: string;
}
