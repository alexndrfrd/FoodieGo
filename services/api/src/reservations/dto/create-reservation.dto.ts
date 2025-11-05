import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsDateString,
  Min,
} from 'class-validator';

export class CreateReservationDto {
  @ApiProperty({ example: 'restaurant-uuid' })
  @IsString()
  @IsNotEmpty()
  restaurantId: string;

  @ApiProperty({ example: '2025-11-10T19:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  reservationTime: Date;

  @ApiProperty({ example: 4, description: 'Number of guests' })
  @IsNumber()
  @Min(1)
  partySize: number;

  @ApiProperty({ example: 'table-uuid', required: false })
  @IsString()
  @IsOptional()
  tableId?: string;

  @ApiProperty({ example: 'Birthday celebration', required: false })
  @IsString()
  @IsOptional()
  specialRequests?: string;

  @ApiProperty({ example: 'Window seat preferred', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

