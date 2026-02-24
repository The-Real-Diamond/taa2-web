import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  OneToMany,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Clinic } from '../../clinics/entities/clinic.entity';
import { ServiceDetailsLaser } from './service-details-laser.entity';
import { ServiceDetailsInjection } from './service-details-injection.entity';
import { ServiceDetailsSkin } from './service-details-skin.entity';
import { ServicePackage } from './service-package.entity';

export enum ServiceType {
  LASER = 'laser',
  INJECTION = 'injection',
  SKIN = 'skin',
}

@Entity('clinic_services')
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'clinic_id' })
  clinicId: number;

  @ManyToOne(() => Clinic, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'clinic_id' })
  clinic: Clinic;

  @Column({ name: 'service_name' })
  serviceName: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ nullable: true })
  duration: number; // in minutes

  @Column({
    type: 'enum',
    enum: ServiceType,
  })
  type: ServiceType;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToOne(() => ServiceDetailsLaser, (details) => details.service, {
    cascade: true,
    eager: true,
  })
  laserDetails?: ServiceDetailsLaser;

  @OneToOne(() => ServiceDetailsInjection, (details) => details.service, {
    cascade: true,
    eager: true,
  })
  injectionDetails?: ServiceDetailsInjection;

  @OneToOne(() => ServiceDetailsSkin, (details) => details.service, {
    cascade: true,
    eager: true,
  })
  skinDetails?: ServiceDetailsSkin;

  @OneToMany(() => ServicePackage, (pkg) => pkg.service, {
    cascade: true,
    eager: true,
  })
  packages: ServicePackage[];
}
