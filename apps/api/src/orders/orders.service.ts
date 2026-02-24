import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus, OrderType } from './entities/order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const order = this.ordersRepository.create({
      ...createOrderDto,
      status: OrderStatus.PENDING,
    });
    return this.ordersRepository.save(order);
  }

  async findAll(filters?: { 
    status?: OrderStatus; 
    clinicId?: number;
    orderType?: OrderType;
  }): Promise<Order[]> {
    const query = this.ordersRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.clinic', 'clinic')
      .leftJoinAndSelect('order.product', 'product')
      .leftJoinAndSelect('order.serviceProvider', 'serviceProvider');

    if (filters?.status) {
      query.andWhere('order.status = :status', { status: filters.status });
    }

    if (filters?.clinicId) {
      query.andWhere('order.clinicId = :clinicId', { clinicId: filters.clinicId });
    }

    if (filters?.orderType) {
      query.andWhere('order.orderType = :orderType', { orderType: filters.orderType });
    }

    query.orderBy('order.createdAt', 'DESC');

    return query.getMany();
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['clinic', 'product', 'serviceProvider'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateStatus(id: number, updateOrderStatusDto: UpdateOrderStatusDto): Promise<Order> {
    const order = await this.findOne(id);
    Object.assign(order, updateOrderStatusDto);
    return this.ordersRepository.save(order);
  }
}
