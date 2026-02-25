import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Device } from './entities/device.entity';
import { CreateDeviceDto } from './dto/create-device.dto';
import { UpdateDeviceDto } from './dto/update-device.dto';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(Device)
    private devicesRepository: Repository<Device>,
  ) {}

  async create(createDeviceDto: CreateDeviceDto): Promise<Device> {
    const device = this.devicesRepository.create(createDeviceDto);
    return this.devicesRepository.save(device);
  }

  async findAll(search?: string): Promise<Device[]> {
    const query = this.devicesRepository.createQueryBuilder('device');

    if (search) {
      query.where(
        '(device.name LIKE :search OR device.country LIKE :search OR device.modelNumber LIKE :search)',
        { search: `%${search}%` },
      );
    }

    query.orderBy('device.name', 'ASC');

    return query.getMany();
  }

  async findOne(id: number): Promise<Device> {
    const device = await this.devicesRepository.findOne({
      where: { id },
      relations: ['clinics'],
    });

    if (!device) {
      throw new NotFoundException('Device not found');
    }

    return device;
  }

  async update(id: number, updateDeviceDto: UpdateDeviceDto): Promise<Device> {
    const device = await this.findOne(id);
    Object.assign(device, updateDeviceDto);
    return this.devicesRepository.save(device);
  }

  async remove(id: number): Promise<void> {
    const device = await this.findOne(id);
    await this.devicesRepository.remove(device);
  }
}
