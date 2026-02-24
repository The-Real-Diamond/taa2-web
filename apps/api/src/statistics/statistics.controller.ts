import {
  Controller,
  Get,
  Query,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('admin/statistics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('overview')
  getOverview() {
    return this.statisticsService.getOverview();
  }

  @Get('revenue')
  getRevenue(@Query('period') period?: 'daily' | 'weekly' | 'monthly') {
    return this.statisticsService.getRevenueByPeriod(period);
  }

  @Get('orders/status')
  getOrdersByStatus() {
    return this.statisticsService.getOrdersByStatus();
  }

  @Get('orders/type')
  getOrdersByType() {
    return this.statisticsService.getOrdersByType();
  }

  @Get('clinics/trend')
  getClinicTrend(@Query('months') months?: string) {
    const monthsNum = months ? parseInt(months) : 6;
    return this.statisticsService.getClinicRegistrationTrend(monthsNum);
  }

  @Get('clinics/status')
  getClinicsByStatus() {
    return this.statisticsService.getClinicsByStatus();
  }

  @Get('services/type')
  getServicesByType() {
    return this.statisticsService.getServicesByType();
  }

  @Get('top-clinics')
  getTopClinics(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 10;
    return this.statisticsService.getTopClinics(limitNum);
  }

  @Get('recent-activity')
  getRecentActivity(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 10;
    return this.statisticsService.getRecentActivity(limitNum);
  }

  @Get('clinic/:id')
  getClinicSummary(@Param('id', ParseIntPipe) id: number) {
    return this.statisticsService.getClinicSummary(id);
  }
}
