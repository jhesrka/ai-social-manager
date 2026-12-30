import { IsBoolean, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class GenerateImageDto {
  @IsString()
  @MinLength(5)
  prompt: string;

  @IsIn(['1080x1080', '1080x1350', '1080x1920', '1200x630'])
  format: '1080x1080' | '1080x1350' | '1080x1920' | '1200x630';

  @IsOptional()
  @IsBoolean()
  composeLogo?: boolean;

  @IsOptional()
  @IsIn(['top-left', 'top-right', 'bottom-left', 'bottom-right'])
  logoPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}
