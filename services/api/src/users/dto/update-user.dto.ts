import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray, MaxLength, IsUrl } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({
    example: 'Alexandru',
    description: 'First name',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  firstName?: string;

  @ApiProperty({
    example: 'Besleaga',
    description: 'Last name',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  lastName?: string;

  @ApiProperty({
    example: '+40723456789',
    description: 'Phone number',
    required: false,
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    example: 'https://example.com/avatar.jpg',
    description: 'Avatar URL',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  avatarUrl?: string;

  @ApiProperty({
    example: ['vegetarian', 'gluten-free'],
    description: 'Dietary restrictions',
    required: false,
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryRestrictions?: string[];

  @ApiProperty({
    example: ['italian', 'japanese'],
    description: 'Favorite cuisines',
    required: false,
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  favoriteCuisines?: string[];

  @ApiProperty({
    example: 'ro',
    description: 'Preferred language',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(5)
  preferredLanguage?: string;

  @ApiProperty({
    example: { email: true, sms: false, push: true },
    description: 'Notification preferences',
    required: false,
  })
  @IsOptional()
  notificationPreferences?: any;
}

