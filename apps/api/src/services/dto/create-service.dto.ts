import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  ValidateNested,
  IsArray,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ServiceType } from '../entities/service.entity';
import { InjectionOrigin } from '../entities/service-details-injection.entity';

export class CreateServiceLaserDetailsDto {
  @IsOptional()
  @IsString()
  pulseCountType?: string;

  @IsOptional()
  @IsNumber()
  sessionCount?: number;

  @IsOptional()
  @IsNumber()
  sessionDuration?: number;

  @IsOptional()
  @IsDateString()
  manufacturingDate?: string;
}

export class CreateServiceInjectionDetailsDto {
  @IsOptional()
  @IsString()
  materialName?: string;

  @IsOptional()
  @IsNumber()
  sizeMl?: number;

  @IsOptional()
  @IsEnum(InjectionOrigin)
  origin?: InjectionOrigin;
}

export class CreateServiceSkinDetailsDto {
  @IsOptional()
  @IsString()
  deviceType?: string;

  @IsOptional()
  @IsNumber()
  sessionDuration?: number;

  @IsOptional()
  @IsNumber()
  stepsCount?: number;
}

export class CreateServicePackageDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsNumber()
  sessions?: number;

  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  discount?: number;
}

export class CreateServiceDto {
  @IsString()
  serviceName: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  duration?: number;

  @IsEnum(ServiceType)
  type: ServiceType;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateServiceLaserDetailsDto)
  laserDetails?: CreateServiceLaserDetailsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateServiceInjectionDetailsDto)
  injectionDetails?: CreateServiceInjectionDetailsDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateServiceSkinDetailsDto)
  skinDetails?: CreateServiceSkinDetailsDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateServicePackageDto)
  packages?: CreateServicePackageDto[];
}
