import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Clinic, ClinicStatus } from './entities/clinic.entity';
import { CreateClinicDto } from './dto/create-clinic.dto';
import { UpdateClinicDto } from './dto/update-clinic.dto';
import { UsersService } from '../users/users.service';
import { UserRole, UserStatus } from '../users/entities/user.entity';
import { Device } from '../devices/entities/device.entity';
import { Doctor } from '../doctors/entities/doctor.entity';

@Injectable()
export class ClinicsService {
  constructor(
    @InjectRepository(Clinic)
    private clinicsRepository: Repository<Clinic>,
    @InjectRepository(Device)
    private devicesRepository: Repository<Device>,
    @InjectRepository(Doctor)
    private doctorsRepository: Repository<Doctor>,
    private usersService: UsersService,
  ) {}

  async create(createClinicDto: CreateClinicDto, createdByAdmin = false) {
    const existingUser = await this.usersService.findByEmail(createClinicDto.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const user = await this.usersService.create({
      email: createClinicDto.email,
      password: createClinicDto.password,
    });

    const clinic = this.clinicsRepository.create({
      userId: user.id,
      name: createClinicDto.name,
      phone: createClinicDto.phone,
      specialization: createClinicDto.specialization,
      address: createClinicDto.address,
      googleMapsLink: createClinicDto.googleMapsLink,
      taxId: createClinicDto.taxId,
      commercialRegister: createClinicDto.commercialRegister,
      license: createClinicDto.license,
      practicingLicense: createClinicDto.practicingLicense,
      logoUrl: createClinicDto.logoUrl,
      licenseDocumentUrl: createClinicDto.licenseDocumentUrl,
      commercialRegisterUrl: createClinicDto.commercialRegisterUrl,
      practicingLicenseUrl: createClinicDto.practicingLicenseUrl,
      operatingHours: createClinicDto.operatingHours,
      facilities: createClinicDto.facilities,
      holidays: createClinicDto.holidays,
      status: createdByAdmin ? ClinicStatus.APPROVED : ClinicStatus.PENDING,
    });

    if (createdByAdmin) {
      clinic.approvedAt = new Date();
      await this.usersService.updateStatus(user.id, UserStatus.ACTIVE);
      await this.usersService.updateEmailVerified(user.id, true);
    }

    const savedClinic = await this.clinicsRepository.save(clinic);

    // Assign devices if provided
    if (createClinicDto.deviceIds && createClinicDto.deviceIds.length > 0) {
      const devices = await this.devicesRepository.findBy({
        id: In(createClinicDto.deviceIds),
      });
      savedClinic.devices = devices;
    }

    // Assign doctors if provided
    if (createClinicDto.doctorIds && createClinicDto.doctorIds.length > 0) {
      const doctors = await this.doctorsRepository.findBy({
        id: In(createClinicDto.doctorIds),
      });
      savedClinic.doctors = doctors;
    }

    return this.clinicsRepository.save(savedClinic);
  }

  async findAll(filters?: { status?: ClinicStatus; page?: number; limit?: number }) {
    const query = this.clinicsRepository.createQueryBuilder('clinic')
      .leftJoinAndSelect('clinic.user', 'user')
      .select([
        'clinic',
        'user.id',
        'user.email',
        'user.status',
        'user.emailVerified',
      ]);

    if (filters?.status) {
      query.where('clinic.status = :status', { status: filters.status });
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    query.skip(skip).take(limit).orderBy('clinic.createdAt', 'DESC');

    const [clinics, total] = await query.getManyAndCount();

    return {
      data: clinics,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const clinic = await this.clinicsRepository.findOne({
      where: { id },
      relations: ['user', 'devices', 'doctors'],
    });

    if (!clinic) {
      throw new NotFoundException('Clinic not found');
    }

    return clinic;
  }

  async findByUserId(userId: number) {
    return this.clinicsRepository.findOne({
      where: { userId },
      relations: ['user'],
    });
  }

  async update(id: number, updateClinicDto: UpdateClinicDto) {
    const clinic = await this.findOne(id);

    Object.assign(clinic, updateClinicDto);

    // Update devices if provided
    if (updateClinicDto.deviceIds !== undefined) {
      if (updateClinicDto.deviceIds.length > 0) {
        const devices = await this.devicesRepository.findBy({
          id: In(updateClinicDto.deviceIds),
        });
        clinic.devices = devices;
      } else {
        clinic.devices = [];
      }
    }

    // Update doctors if provided
    if (updateClinicDto.doctorIds !== undefined) {
      if (updateClinicDto.doctorIds.length > 0) {
        const doctors = await this.doctorsRepository.findBy({
          id: In(updateClinicDto.doctorIds),
        });
        clinic.doctors = doctors;
      } else {
        clinic.doctors = [];
      }
    }

    return this.clinicsRepository.save(clinic);
  }

  async approve(id: number, approvedBy: number) {
    const clinic = await this.findOne(id);

    if (clinic.status === ClinicStatus.APPROVED) {
      throw new ConflictException('Clinic is already approved');
    }

    clinic.status = ClinicStatus.APPROVED;
    clinic.approvedAt = new Date();
    clinic.approvedBy = approvedBy;

    await this.usersService.updateStatus(clinic.userId, UserStatus.ACTIVE);
    await this.usersService.updateEmailVerified(clinic.userId, true);

    return this.clinicsRepository.save(clinic);
  }

  async reject(id: number, reason?: string) {
    const clinic = await this.findOne(id);

    clinic.status = ClinicStatus.REJECTED;
    clinic.rejectionReason = reason;

    await this.usersService.updateStatus(clinic.userId, UserStatus.REJECTED);

    return this.clinicsRepository.save(clinic);
  }

  async suspend(id: number, reason?: string) {
    const clinic = await this.findOne(id);

    clinic.status = ClinicStatus.SUSPENDED;
    clinic.rejectionReason = reason;

    await this.usersService.updateStatus(clinic.userId, UserStatus.SUSPENDED);

    return this.clinicsRepository.save(clinic);
  }

  async remove(id: number) {
    const clinic = await this.findOne(id);
    const userId = clinic.userId;
    
    // Delete the clinic first
    await this.clinicsRepository.remove(clinic);
    
    // Then delete the associated user
    if (userId) {
      await this.usersService.remove(userId);
    }
    
    return { message: 'Clinic and associated user deleted successfully' };
  }

  async updateLogo(id: number, logoUrl: string) {
    const clinic = await this.findOne(id);
    clinic.logoUrl = logoUrl;
    return this.clinicsRepository.save(clinic);
  }

  async updateLicenseDocument(id: number, documentUrl: string) {
    const clinic = await this.findOne(id);
    clinic.licenseDocumentUrl = documentUrl;
    return this.clinicsRepository.save(clinic);
  }
}
