import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Service } from './service.entity';

@Entity('service_details_laser')
export class ServiceDetailsLaser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'service_id', unique: true })
  serviceId: number;

  @OneToOne(() => Service, (service) => service.laserDetails, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'service_id' })
  service: Service;

  @Column({ name: 'pulse_count_type', nullable: true })
  pulseCountType: string;

  @Column({ name: 'session_count', nullable: true })
  sessionCount: number;

  @Column({ name: 'session_duration', nullable: true })
  sessionDuration: number; // in minutes

  @Column({ name: 'manufacturing_date', type: 'date', nullable: true })
  manufacturingDate: Date;
}
