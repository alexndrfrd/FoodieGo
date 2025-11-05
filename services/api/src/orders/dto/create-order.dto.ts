import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  ValidateNested,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AddOrderItemDto } from './add-order-item.dto';
import { OrderType } from '@prisma/client';

export class CreateOrderDto {
  @ApiProperty({ example: 'restaurant-uuid' })
  @IsString()
  @IsNotEmpty()
  restaurantId: string;

  @ApiProperty({ enum: OrderType, example: 'dine_in' })
  @IsEnum(OrderType)
  @IsNotEmpty()
  type: OrderType;

  @ApiProperty({ example: 'table-uuid', required: false })
  @IsString()
  @IsOptional()
  tableId?: string;

  @ApiProperty({ example: 'reservation-uuid', required: false })
  @IsString()
  @IsOptional()
  reservationId?: string;

  @ApiProperty({ type: [AddOrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddOrderItemDto)
  items: AddOrderItemDto[];

  @ApiProperty({ example: 'Please bring extra napkins', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

