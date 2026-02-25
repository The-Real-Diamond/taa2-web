import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinColumn,
  JoinTable,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Device } from '../../devices/entities/device.entity';
import { Doctor } from '../../doctors/entities/doctor.entity';

export enum ClinicStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended',
}

@Entity('clinics')
export class Clinic {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column({ nullable: true })
  specialization: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ name: 'google_maps_link', type: 'text', nullable: true })
  googleMapsLink: string;

  @Column({ name: 'tax_id', nullable: true })
  taxId: string;

  @Column({ name: 'commercial_register', nullable: true })
  commercialRegister: string;

  @Column({ nullable: true })
  license: string;

  @Column({ name: 'practicing_license', nullable: true })
  practicingLicense: string;

  @Column({ name: 'logo_url', nullable: true })
  logoUrl: string;

  @Column({ name: 'license_document_url', nullable: true })
  licenseDocumentUrl: string;

  @Column({ name: 'commercial_register_url', nullable: true })
  commercialRegisterUrl: string;

  @Column({ name: 'practicing_license_url', nullable: true })
  practicingLicenseUrl: string;

  @Column({ type: 'json', nullable: true })
  operatingHours: {
    day: string;
    openTime: string;
    closeTime: string;
    isClosed: boolean;
  }[];

  @Column({ type: 'json', nullable: true })
  facilities: string[];

  @Column({ type: 'json', nullable: true })
  holidays: {
    date: string;
    description: string;
  }[];

  @Column({
    type: 'enum',
    enum: ClinicStatus,
    default: ClinicStatus.PENDING,
  })
  status: ClinicStatus;

  @Column({ name: 'rejection_reason', type: 'text', nullable: true })
  rejectionReason: string;

  @Column({ name: 'approved_at', type: 'timestamp', nullable: true })
  approvedAt: Date;

  @Column({ name: 'approved_by', nullable: true })
  approvedBy: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToMany(() => Device, (device) => device.clinics)
  @JoinTable({
    name: 'clinic_devices',
    joinColumn: { name: 'clinic_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'device_id', referencedColumnName: 'id' },
  })
  devices: Device[];

  @ManyToMany(() => Doctor, (doctor) => doctor.clinics)
  @JoinTable({
    name: 'clinic_doctors',
    joinColumn: { name: 'clinic_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'doctor_id', referencedColumnName: 'id' },
  })
  doctors: Doctor[];
}
