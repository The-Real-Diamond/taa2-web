import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
} from 'typeorm';
import { Clinic } from '../../clinics/entities/clinic.entity';

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'image_path', type: 'varchar', length: 500, nullable: true })
  imagePath: string;

  @Column({ name: 'degree_name', type: 'varchar', length: 255 })
  degreeName: string;

  @Column({ name: 'years_of_experience', type: 'int' })
  yearsOfExperience: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToMany(() => Clinic, (clinic) => clinic.doctors)
  clinics: Clinic[];
}
