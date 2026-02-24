import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ServiceProvider } from './entities/service-provider.entity';
import { CreateServiceProviderDto } from './dto/create-service-provider.dto';
import { UpdateServiceProviderDto } from './dto/update-service-provider.dto';

@Injectable()
export class ServiceProvidersService {
  constructor(
    @InjectRepository(ServiceProvider)
    private serviceProvidersRepository: Repository<ServiceProvider>,
  ) {}

  async create(createServiceProviderDto: CreateServiceProviderDto): Promise<ServiceProvider> {
    const serviceProvider = this.serviceProvidersRepository.create(createServiceProviderDto);
    return this.serviceProvidersRepository.save(serviceProvider);
  }

  async findAll(filters?: { isActive?: boolean; serviceType?: string }): Promise<ServiceProvider[]> {
    const query = this.serviceProvidersRepository.createQueryBuilder('serviceProvider');

    if (filters?.isActive !== undefined) {
      query.andWhere('serviceProvider.isActive = :isActive', { isActive: filters.isActive });
    }

    if (filters?.serviceType) {
      query.andWhere('serviceProvider.serviceType = :serviceType', { serviceType: filters.serviceType });
    }

    query.orderBy('serviceProvider.name', 'ASC');

    return query.getMany();
  }

  async findOne(id: number): Promise<ServiceProvider> {
    const serviceProvider = await this.serviceProvidersRepository.findOne({
      where: { id },
    });

    if (!serviceProvider) {
      throw new NotFoundException('Service provider not found');
    }

    return serviceProvider;
  }

  async update(id: number, updateServiceProviderDto: UpdateServiceProviderDto): Promise<ServiceProvider> {
    const serviceProvider = await this.findOne(id);
    Object.assign(serviceProvider, updateServiceProviderDto);
    return this.serviceProvidersRepository.save(serviceProvider);
  }

  async remove(id: number): Promise<void> {
    const serviceProvider = await this.findOne(id);
    await this.serviceProvidersRepository.remove(serviceProvider);
  }
}
