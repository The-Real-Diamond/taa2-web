import { IsNumber, IsEnum, IsOptional, IsString, Min } from 'class-validator';
import { OrderType } from '../entities/order.entity';

export class CreateOrderDto {
  @IsNumber()
  clinicId: number;

  @IsEnum(OrderType)
  orderType: OrderType;

  @IsOptional()
  @IsNumber()
  productId?: number;

  @IsOptional()
  @IsNumber()
  serviceProviderId?: number;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  totalPrice: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
