import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service, ServiceType } from './entities/service.entity';
import { ServiceDetailsLaser } from './entities/service-details-laser.entity';
import { ServiceDetailsInjection } from './entities/service-details-injection.entity';
import { ServiceDetailsSkin } from './entities/service-details-skin.entity';
import { ServicePackage } from './entities/service-package.entity';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private servicesRepository: Repository<Service>,
    @InjectRepository(ServiceDetailsLaser)
    private laserDetailsRepository: Repository<ServiceDetailsLaser>,
    @InjectRepository(ServiceDetailsInjection)
    private injectionDetailsRepository: Repository<ServiceDetailsInjection>,
    @InjectRepository(ServiceDetailsSkin)
    private skinDetailsRepository: Repository<ServiceDetailsSkin>,
    @InjectRepository(ServicePackage)
    private packagesRepository: Repository<ServicePackage>,
  ) {}

  async create(clinicId: number, createServiceDto: CreateServiceDto): Promise<Service> {
    const service = this.servicesRepository.create({
      clinicId,
      serviceName: createServiceDto.serviceName,
      description: createServiceDto.description,
      price: createServiceDto.price,
      duration: createServiceDto.duration,
      type: createServiceDto.type,
      isActive: createServiceDto.isActive ?? true,
    });

    const savedService = await this.servicesRepository.save(service);

    // Create type-specific details
    if (createServiceDto.type === ServiceType.LASER && createServiceDto.laserDetails) {
      const laserDetails = this.laserDetailsRepository.create({
        serviceId: savedService.id,
        ...createServiceDto.laserDetails,
      });
      await this.laserDetailsRepository.save(laserDetails);
    }

    if (createServiceDto.type === ServiceType.INJECTION && createServiceDto.injectionDetails) {
      const injectionDetails = this.injectionDetailsRepository.create({
        serviceId: savedService.id,
        ...createServiceDto.injectionDetails,
      });
      await this.injectionDetailsRepository.save(injectionDetails);
    }

    if (createServiceDto.type === ServiceType.SKIN && createServiceDto.skinDetails) {
      const skinDetails = this.skinDetailsRepository.create({
        serviceId: savedService.id,
        ...createServiceDto.skinDetails,
      });
      await this.skinDetailsRepository.save(skinDetails);
    }

    // Create packages if provided
    if (createServiceDto.packages && createServiceDto.packages.length > 0) {
      const packages = createServiceDto.packages.map((pkg) =>
        this.packagesRepository.create({
          serviceId: savedService.id,
          ...pkg,
        }),
      );
      await this.packagesRepository.save(packages);
    }

    return this.findOne(savedService.id);
  }

  async findAll(filters?: { clinicId?: number; type?: ServiceType; isActive?: boolean }) {
    const query = this.servicesRepository
      .createQueryBuilder('service')
      .leftJoinAndSelect('service.clinic', 'clinic')
      .leftJoinAndSelect('service.laserDetails', 'laserDetails')
      .leftJoinAndSelect('service.injectionDetails', 'injectionDetails')
      .leftJoinAndSelect('service.skinDetails', 'skinDetails')
      .leftJoinAndSelect('service.packages', 'packages');

    if (filters?.clinicId) {
      query.where('service.clinicId = :clinicId', { clinicId: filters.clinicId });
    }

    if (filters?.type) {
      query.andWhere('service.type = :type', { type: filters.type });
    }

    if (filters?.isActive !== undefined) {
      query.andWhere('service.isActive = :isActive', { isActive: filters.isActive });
    }

    query.orderBy('service.createdAt', 'DESC');

    return query.getMany();
  }

  async findOne(id: number): Promise<Service> {
    const service = await this.servicesRepository.findOne({
      where: { id },
      relations: ['clinic', 'laserDetails', 'injectionDetails', 'skinDetails', 'packages'],
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    return service;
  }

  async findByClinic(clinicId: number): Promise<Service[]> {
    return this.findAll({ clinicId });
  }

  async update(id: number, updateServiceDto: UpdateServiceDto): Promise<Service> {
    const service = await this.findOne(id);

    // Update basic service fields
    Object.assign(service, {
      serviceName: updateServiceDto.serviceName ?? service.serviceName,
      description: updateServiceDto.description ?? service.description,
      price: updateServiceDto.price ?? service.price,
      duration: updateServiceDto.duration ?? service.duration,
      isActive: updateServiceDto.isActive ?? service.isActive,
    });

    await this.servicesRepository.save(service);

    // Update type-specific details
    if (updateServiceDto.laserDetails && service.type === ServiceType.LASER) {
      if (service.laserDetails) {
        Object.assign(service.laserDetails, updateServiceDto.laserDetails);
        await this.laserDetailsRepository.save(service.laserDetails);
      } else {
        const laserDetails = this.laserDetailsRepository.create({
          serviceId: service.id,
          ...updateServiceDto.laserDetails,
        });
        await this.laserDetailsRepository.save(laserDetails);
      }
    }

    if (updateServiceDto.injectionDetails && service.type === ServiceType.INJECTION) {
      if (service.injectionDetails) {
        Object.assign(service.injectionDetails, updateServiceDto.injectionDetails);
        await this.injectionDetailsRepository.save(service.injectionDetails);
      } else {
        const injectionDetails = this.injectionDetailsRepository.create({
          serviceId: service.id,
          ...updateServiceDto.injectionDetails,
        });
        await this.injectionDetailsRepository.save(injectionDetails);
      }
    }

    if (updateServiceDto.skinDetails && service.type === ServiceType.SKIN) {
      if (service.skinDetails) {
        Object.assign(service.skinDetails, updateServiceDto.skinDetails);
        await this.skinDetailsRepository.save(service.skinDetails);
      } else {
        const skinDetails = this.skinDetailsRepository.create({
          serviceId: service.id,
          ...updateServiceDto.skinDetails,
        });
        await this.skinDetailsRepository.save(skinDetails);
      }
    }

    // Update packages if provided
    if (updateServiceDto.packages) {
      // Remove existing packages
      await this.packagesRepository.delete({ serviceId: service.id });

      // Create new packages
      if (updateServiceDto.packages.length > 0) {
        const packages = updateServiceDto.packages.map((pkg) =>
          this.packagesRepository.create({
            serviceId: service.id,
            ...pkg,
          }),
        );
        await this.packagesRepository.save(packages);
      }
    }

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const service = await this.findOne(id);
    await this.servicesRepository.remove(service);
  }

  async verifyOwnership(serviceId: number, clinicId: number): Promise<void> {
    const service = await this.findOne(serviceId);
    if (service.clinicId !== clinicId) {
      throw new ForbiddenException('You do not have permission to access this service');
    }
  }
}
