import { AssetType } from '@prisma/client';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class UpdateBrandIdentityDto {
  @IsOptional()
  @IsString()
  primaryColor?: string;

  @IsOptional()
  @IsString()
  secondaryColor?: string;

  @IsOptional()
  @IsString()
  typography?: string;

  @IsOptional()
  @IsString()
  compositionRules?: string;
}

export class CreateUploadUrlDto {
  @IsEnum(AssetType)
  type: AssetType;

  @IsString()
  filename: string;

  @IsString()
  mimeType: string;

  @IsInt()
  @Min(1)
  @Max(20 * 1024 * 1024)
  sizeBytes: number;
}

export class RegisterBrandAssetDto {
  @IsEnum(AssetType)
  type: AssetType;

  @IsString()
  name: string;

  @IsString()
  r2Key: string;

  @IsString()
  url: string;

  @IsString()
  mimeType: string;

  @IsInt()
  @Min(1)
  sizeBytes: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
