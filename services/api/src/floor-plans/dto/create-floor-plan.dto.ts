import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsUrl,
} from 'class-validator';

export class CreateFloorPlanDto {
  @ApiProperty({ example: 'Main Floor' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Main dining area', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 1000, description: 'Canvas width in pixels', required: false })
  @IsNumber()
  @IsOptional()
  canvasWidth?: number;

  @ApiProperty({ example: 800, description: 'Canvas height in pixels', required: false })
  @IsNumber()
  @IsOptional()
  canvasHeight?: number;

  @ApiProperty({ example: 'https://example.com/background.jpg', required: false })
  @IsUrl()
  @IsOptional()
  backgroundImageUrl?: string;
}

