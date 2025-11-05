import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsArray,
  IsUrl,
  Min,
} from 'class-validator';

export class CreateMenuItemDto {
  @ApiProperty({ example: 'Margherita Pizza' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'Classic Italian pizza with fresh mozzarella and basil',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 45.99 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 'https://example.com/pizza.jpg', required: false })
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({
    example: ['https://example.com/pizza1.jpg', 'https://example.com/pizza2.jpg'],
    isArray: true,
    required: false,
  })
  @IsArray()
  @IsUrl({}, { each: true })
  @IsOptional()
  imageUrls?: string[];

  @ApiProperty({ example: true, default: true, required: false })
  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsBoolean()
  @IsOptional()
  isVegan?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsBoolean()
  @IsOptional()
  isVegetarian?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsBoolean()
  @IsOptional()
  isGlutenFree?: boolean;

  @ApiProperty({ example: ['nuts', 'dairy'], isArray: true, required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  allergens?: string[];

  @ApiProperty({ example: 1, required: false })
  @IsNumber()
  @IsOptional()
  displayOrder?: number;

  @ApiProperty({ example: 650, description: 'Calories', required: false })
  @IsNumber()
  @IsOptional()
  calories?: number;

  @ApiProperty({ example: '25-30 min', required: false })
  @IsString()
  @IsOptional()
  preparationTime?: string;

  @ApiProperty({ example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isPopular?: boolean;

  @ApiProperty({ example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isNew?: boolean;

  @ApiProperty({
    example: { size: ['small', 'medium', 'large'], extras: ['extra cheese', 'olives'] },
    required: false,
  })
  @IsOptional()
  customizationOptions?: Record<string, any>;

  @ApiProperty({
    example: { protein: 15, carbs: 45, fat: 12 },
    required: false,
  })
  @IsOptional()
  nutritionalInfo?: Record<string, any>;
}

