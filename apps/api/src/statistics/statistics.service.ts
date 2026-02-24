import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Clinic, ClinicStatus } from '../clinics/entities/clinic.entity';
import { Order } from '../orders/entities/order.entity';
import { Service } from '../services/entities/service.entity';

@Injectable()
export class StatisticsService {
  constructor(
    @InjectRepository(Clinic)
    private clinicsRepository: Repository<Clinic>,
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(Service)
    private servicesRepository: Repository<Service>,
  ) {}

  async getOverview() {
    const [totalClinics, pendingClinics, totalOrders, totalServices] = await Promise.all([
      this.clinicsRepository.count(),
      this.clinicsRepository.count({ where: { status: ClinicStatus.PENDING } }),
      this.ordersRepository.count(),
      this.servicesRepository.count(),
    ]);

    const ordersWithPrice = await this.ordersRepository
      .createQueryBuilder('order')
      .select('SUM(order.totalPrice)', 'totalRevenue')
      .getRawOne();

    return {
      totalClinics,
      pendingClinics,
      activeClinics: totalClinics - pendingClinics,
      totalOrders,
      totalServices,
      totalRevenue: parseFloat(ordersWithPrice?.totalRevenue || '0'),
    };
  }

  async getRevenueByPeriod(period: 'daily' | 'weekly' | 'monthly' = 'monthly') {
    let dateFormat: string;
    let groupBy: string;

    switch (period) {
      case 'daily':
        dateFormat = '%Y-%m-%d';
        groupBy = 'DATE(order.createdAt)';
        break;
      case 'weekly':
        dateFormat = '%Y-%u';
        groupBy = 'YEARWEEK(order.createdAt)';
        break;
      case 'monthly':
      default:
        dateFormat = '%Y-%m';
        groupBy = 'DATE_FORMAT(order.createdAt, "%Y-%m")';
        break;
    }

    const revenueData = await this.ordersRepository
      .createQueryBuilder('order')
      .select(`DATE_FORMAT(order.createdAt, '${dateFormat}')`, 'period')
      .addSelect('SUM(order.totalPrice)', 'revenue')
      .addSelect('COUNT(order.id)', 'orderCount')
      .where('order.status != :status', { status: 'rejected' })
      .groupBy(groupBy)
      .orderBy('period', 'ASC')
      .limit(12)
      .getRawMany();

    return revenueData.map((item) => ({
      period: item.period,
      revenue: parseFloat(item.revenue || '0'),
      orderCount: parseInt(item.orderCount || '0'),
    }));
  }

  async getOrdersByStatus() {
    const orderStats = await this.ordersRepository
      .createQueryBuilder('order')
      .select('order.status', 'status')
      .addSelect('COUNT(order.id)', 'count')
      .addSelect('SUM(order.totalPrice)', 'totalValue')
      .groupBy('order.status')
      .getRawMany();

    return orderStats.map((stat) => ({
      status: stat.status,
      count: parseInt(stat.count || '0'),
      totalValue: parseFloat(stat.totalValue || '0'),
    }));
  }

  async getOrdersByType() {
    const orderTypeStats = await this.ordersRepository
      .createQueryBuilder('order')
      .select('order.orderType', 'type')
      .addSelect('COUNT(order.id)', 'count')
      .addSelect('SUM(order.totalPrice)', 'totalValue')
      .groupBy('order.orderType')
      .getRawMany();

    return orderTypeStats.map((stat) => ({
      type: stat.type,
      count: parseInt(stat.count || '0'),
      totalValue: parseFloat(stat.totalValue || '0'),
    }));
  }

  async getClinicRegistrationTrend(months: number = 6) {
    const clinicTrend = await this.clinicsRepository
      .createQueryBuilder('clinic')
      .select("DATE_FORMAT(clinic.createdAt, '%Y-%m')", 'month')
      .addSelect('COUNT(clinic.id)', 'count')
      .where('clinic.createdAt >= DATE_SUB(NOW(), INTERVAL :months MONTH)', { months })
      .groupBy('month')
      .orderBy('month', 'ASC')
      .getRawMany();

    return clinicTrend.map((item) => ({
      month: item.month,
      count: parseInt(item.count || '0'),
    }));
  }

  async getClinicsByStatus() {
    const clinicStats = await this.clinicsRepository
      .createQueryBuilder('clinic')
      .select('clinic.status', 'status')
      .addSelect('COUNT(clinic.id)', 'count')
      .groupBy('clinic.status')
      .getRawMany();

    return clinicStats.map((stat) => ({
      status: stat.status,
      count: parseInt(stat.count || '0'),
    }));
  }

  async getServicesByType() {
    const serviceStats = await this.servicesRepository
      .createQueryBuilder('service')
      .select('service.type', 'type')
      .addSelect('COUNT(service.id)', 'count')
      .addSelect('AVG(service.price)', 'avgPrice')
      .groupBy('service.type')
      .getRawMany();

    return serviceStats.map((stat) => ({
      type: stat.type,
      count: parseInt(stat.count || '0'),
      avgPrice: parseFloat(stat.avgPrice || '0'),
    }));
  }

  async getTopClinics(limit: number = 10) {
    const topClinics = await this.ordersRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.clinic', 'clinic')
      .select('clinic.id', 'clinicId')
      .addSelect('clinic.name', 'clinicName')
      .addSelect('COUNT(order.id)', 'orderCount')
      .addSelect('SUM(order.totalPrice)', 'totalRevenue')
      .groupBy('clinic.id')
      .orderBy('totalRevenue', 'DESC')
      .limit(limit)
      .getRawMany();

    return topClinics.map((item) => ({
      clinicId: item.clinicId,
      clinicName: item.clinicName,
      orderCount: parseInt(item.orderCount || '0'),
      totalRevenue: parseFloat(item.totalRevenue || '0'),
    }));
  }

  async getRecentActivity(limit: number = 10) {
    const recentOrders = await this.ordersRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.clinic', 'clinic')
      .leftJoinAndSelect('order.product', 'product')
      .leftJoinAndSelect('order.serviceProvider', 'serviceProvider')
      .orderBy('order.createdAt', 'DESC')
      .limit(limit)
      .getMany();

    return recentOrders.map((order) => ({
      id: order.id,
      type: order.orderType,
      clinic: order.clinic?.name,
      item: order.orderType === 'product' ? order.product?.name : order.serviceProvider?.name,
      amount: order.totalPrice,
      status: order.status,
      createdAt: order.createdAt,
    }));
  }

  async getClinicSummary(clinicId: number) {
    const [orderCount, totalSpent, services] = await Promise.all([
      this.ordersRepository.count({ where: { clinicId } }),
      this.ordersRepository
        .createQueryBuilder('order')
        .select('SUM(order.totalPrice)', 'total')
        .where('order.clinicId = :clinicId', { clinicId })
        .getRawOne(),
      this.servicesRepository.count({ where: { clinicId } }),
    ]);

    const recentOrders = await this.ordersRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.product', 'product')
      .leftJoinAndSelect('order.serviceProvider', 'serviceProvider')
      .where('order.clinicId = :clinicId', { clinicId })
      .orderBy('order.createdAt', 'DESC')
      .limit(5)
      .getMany();

    return {
      orderCount,
      totalSpent: parseFloat(totalSpent?.total || '0'),
      servicesCount: services,
      recentOrders: recentOrders.map((order) => ({
        id: order.id,
        type: order.orderType,
        item: order.orderType === 'product' ? order.product?.name : order.serviceProvider?.name,
        amount: order.totalPrice,
        status: order.status,
        createdAt: order.createdAt,
      })),
    };
  }
}
