import { PartialType } from '@nestjs/mapped-types';
import { CreateClinicDto } from './create-clinic.dto';
import { IsOptional, IsString } from 'class-validator';

export class UpdateClinicDto extends PartialType(CreateClinicDto) {
  @IsOptional()
  @IsString()
  rejectionReason?: string;
}
