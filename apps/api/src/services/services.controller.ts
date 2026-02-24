import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';
import { ServiceType } from './entities/service.entity';

@Controller('admin/services')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post('clinic/:clinicId')
  create(
    @Param('clinicId', ParseIntPipe) clinicId: number,
    @Body() createServiceDto: CreateServiceDto,
  ) {
    return this.servicesService.create(clinicId, createServiceDto);
  }

  @Get()
  findAll(
    @Query('clinicId') clinicId?: string,
    @Query('type') type?: ServiceType,
    @Query('isActive') isActive?: string,
  ) {
    return this.servicesService.findAll({
      clinicId: clinicId ? parseInt(clinicId) : undefined,
      type,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
    });
  }

  @Get('clinic/:clinicId')
  findByClinic(@Param('clinicId', ParseIntPipe) clinicId: number) {
    return this.servicesService.findByClinic(clinicId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.servicesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateServiceDto: UpdateServiceDto,
  ) {
    return this.servicesService.update(id, updateServiceDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.servicesService.remove(id);
  }
}
