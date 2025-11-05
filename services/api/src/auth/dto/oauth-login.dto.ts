import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional } from 'class-validator';

export class OAuthLoginDto {
  @ApiProperty({
    example: 'google',
    description: 'OAuth provider (google, facebook, apple)',
  })
  @IsString()
  provider: string;

  @ApiProperty({
    example: '1234567890',
    description: 'Provider user ID',
  })
  @IsString()
  providerUserId: string;

  @ApiProperty({
    example: 'alex@example.com',
    description: 'User email from OAuth provider',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'Alexandru',
    description: 'First name from OAuth provider',
    required: false,
  })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({
    example: 'Besleaga',
    description: 'Last name from OAuth provider',
    required: false,
  })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({
    example: 'https://example.com/avatar.jpg',
    description: 'Avatar URL from OAuth provider',
    required: false,
  })
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiProperty({
    example: 'ya29.a0AfH6SMC...',
    description: 'OAuth access token',
  })
  @IsString()
  accessToken: string;

  @ApiProperty({
    example: '1/xEoDL4iW3cxlI7yDbSRFYNG01kVKM2C-259HOF2aQbI',
    description: 'OAuth refresh token',
    required: false,
  })
  @IsOptional()
  @IsString()
  refreshToken?: string;
}

