import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';

export class CreateTableDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  tableNumber: number;

  @ApiProperty({ example: 2, description: 'Minimum capacity' })
  @IsNumber()
  @Min(1)
  minCapacity: number;

  @ApiProperty({ example: 4, description: 'Maximum capacity' })
  @IsNumber()
  @Min(1)
  maxCapacity: number;

  @ApiProperty({ example: 100, description: 'X coordinate on canvas', required: false })
  @IsNumber()
  @IsOptional()
  positionX?: number;

  @ApiProperty({ example: 200, description: 'Y coordinate on canvas', required: false })
  @IsNumber()
  @IsOptional()
  positionY?: number;

  @ApiProperty({ example: 60, description: 'Width in pixels', required: false })
  @IsNumber()
  @IsOptional()
  width?: number;

  @ApiProperty({ example: 60, description: 'Height in pixels', required: false })
  @IsNumber()
  @IsOptional()
  height?: number;

  @ApiProperty({ example: 0, description: 'Rotation in degrees', required: false })
  @IsNumber()
  @Min(0)
  @Max(360)
  @IsOptional()
  rotation?: number;

  @ApiProperty({ example: 'rectangle', description: 'Shape: rectangle, circle, custom', required: false })
  @IsString()
  @IsOptional()
  shape?: string;

  @ApiProperty({ example: 'available', description: 'Status: available, occupied, reserved, unavailable', required: false })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiProperty({ example: false, description: 'Is this a premium table?', required: false })
  @IsBoolean()
  @IsOptional()
  isPremium?: boolean;

  @ApiProperty({ example: false, description: 'Is this a ghost table?', required: false })
  @IsBoolean()
  @IsOptional()
  isGhostTable?: boolean;

  @ApiProperty({ example: true, required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({
    example: { window_view: true, near_bar: false },
    required: false,
  })
  @IsOptional()
  features?: Record<string, any>;
}

