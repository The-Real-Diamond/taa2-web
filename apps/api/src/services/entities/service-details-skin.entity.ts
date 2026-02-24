import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Service } from './service.entity';

@Entity('service_details_skin')
export class ServiceDetailsSkin {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'service_id', unique: true })
  serviceId: number;

  @OneToOne(() => Service, (service) => service.skinDetails, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'service_id' })
  service: Service;

  @Column({ name: 'device_type', nullable: true })
  deviceType: string;

  @Column({ name: 'session_duration', nullable: true })
  sessionDuration: number; // in minutes

  @Column({ name: 'steps_count', nullable: true })
  stepsCount: number;
}
