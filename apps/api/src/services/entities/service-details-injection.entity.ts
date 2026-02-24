import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Service } from './service.entity';

export enum InjectionOrigin {
  LOCAL = 'local',
  INTERNATIONAL = 'international',
}

@Entity('service_details_injection')
export class ServiceDetailsInjection {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'service_id', unique: true })
  serviceId: number;

  @OneToOne(() => Service, (service) => service.injectionDetails, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'service_id' })
  service: Service;

  @Column({ name: 'material_name', nullable: true })
  materialName: string;

  @Column({ name: 'size_ml', type: 'decimal', precision: 5, scale: 2, nullable: true })
  sizeMl: number;

  @Column({
    type: 'enum',
    enum: InjectionOrigin,
    nullable: true,
  })
  origin: InjectionOrigin;
}
