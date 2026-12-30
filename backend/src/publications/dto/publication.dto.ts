import { MediaKind } from '@prisma/client';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateVideoUploadUrlDto {
  @IsString()
  filename: string;

  @IsString()
  mimeType: string;

  @IsInt()
  @Min(1)
  @Max(200 * 1024 * 1024)
  sizeBytes: number;
}

export class CreatePublicationDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsString()
  caption: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hashtags?: string[];

  @IsOptional()
  @IsEnum(MediaKind)
  mediaKind?: MediaKind;

  @IsOptional()
  @IsString()
  mediaUrl?: string;

  @IsOptional()
  @IsString()
  mediaR2Key?: string;

  @IsArray()
  @IsString({ each: true })
  platforms: string[];
}

export class SchedulePublicationDto {
  @IsDateString()
  scheduledForUtc: string;
}
