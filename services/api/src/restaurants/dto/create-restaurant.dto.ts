import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsNumber,
  IsBoolean,
  IsUrl,
  ValidateNested,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

class CreateLocationDto {
  @ApiProperty({ example: 'Strada Victoriei 10', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ example: 'București', required: false })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiProperty({ example: 'București', required: false })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiProperty({ example: '010101', required: false })
  @IsString()
  @IsOptional()
  postalCode?: string;

  @ApiProperty({ example: 'Romania' })
  @IsString()
  @IsNotEmpty()
  country: string;

  @ApiProperty({ example: 44.4268, description: 'Latitude' })
  @IsNumber()
  @IsNotEmpty()
  latitude: number;

  @ApiProperty({ example: 26.1025, description: 'Longitude' })
  @IsNumber()
  @IsNotEmpty()
  longitude: number;

  @ApiProperty({ example: true, required: false })
  @IsBoolean()
  @IsOptional()
  isPrimary?: boolean;

  @ApiProperty({ example: '+40 21 123 4567', required: false })
  @IsString()
  @IsOptional()
  phone?: string;
}

export class CreateRestaurantDto {
  @ApiProperty({ example: 'La Pergola' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'An authentic Italian restaurant in the heart of Bucharest',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: ['Italian', 'Mediterranean'], isArray: true })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  cuisineTypes?: string[];

  @ApiProperty({ example: 2, description: 'Price range: 1 (cheap) to 4 (expensive)' })
  @IsNumber()
  @Min(1)
  @Max(4)
  @IsOptional()
  priceRange?: number;

  @ApiProperty({ example: 'https://example.com/image.jpg', required: false })
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({
    example: ['https://example.com/img1.jpg', 'https://example.com/img2.jpg'],
    isArray: true,
    required: false,
  })
  @IsArray()
  @IsUrl({}, { each: true })
  @IsOptional()
  imageUrls?: string[];

  @ApiProperty({ example: '+40 21 123 4567', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'contact@lapergola.ro', required: false })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'https://lapergola.ro', required: false })
  @IsUrl()
  @IsOptional()
  website?: string;

  @ApiProperty({
    example: {
      monday: { open: '10:00', close: '22:00' },
      tuesday: { open: '10:00', close: '22:00' },
      wednesday: { open: '10:00', close: '22:00' },
      thursday: { open: '10:00', close: '22:00' },
      friday: { open: '10:00', close: '23:00' },
      saturday: { open: '11:00', close: '23:00' },
      sunday: { closed: true },
    },
    required: false,
  })
  @IsOptional()
  operatingHours?: Record<string, any>;

  @ApiProperty({ example: true, required: false, default: true })
  @IsBoolean()
  @IsOptional()
  acceptsReservations?: boolean;

  @ApiProperty({ example: 120, description: 'Seating capacity', required: false })
  @IsNumber()
  @IsOptional()
  capacity?: number;

  @ApiProperty({
    example: ['wifi', 'parking', 'outdoor_seating', 'wheelchair_accessible'],
    isArray: true,
    required: false,
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  features?: string[];

  @ApiProperty({
    example: {
      enable_ai_menu: true,
      enable_interactive_map: true,
      enable_ghost_tables: false,
      enable_blind_date: false,
      enable_kitchen_display: true,
    },
    required: false,
  })
  @IsOptional()
  featuresEnabled?: Record<string, boolean>;

  @ApiProperty({
    type: [CreateLocationDto],
    required: false,
    description: 'Restaurant locations',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateLocationDto)
  @IsOptional()
  locations?: CreateLocationDto[];
}

