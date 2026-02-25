import { IsString, IsEmail, IsOptional, IsArray, ValidateNested, IsNumber, IsUrl } from 'class-validator';
import { Type } from 'class-transformer';

class OperatingHourDto {
  @IsString()
  day: string;

  @IsString()
  openTime: string;

  @IsString()
  closeTime: string;

  @IsOptional()
  isClosed?: boolean;
}

class HolidayDto {
  @IsString()
  date: string;

  @IsString()
  description: string;
}

export class CreateClinicDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  phone: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsString()
  specialization?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  googleMapsLink?: string;

  @IsOptional()
  @IsString()
  taxId?: string;

  @IsOptional()
  @IsString()
  commercialRegister?: string;

  @IsOptional()
  @IsString()
  license?: string;

  @IsOptional()
  @IsString()
  practicingLicense?: string;

  @IsOptional()
  logoUrl?: string;

  @IsOptional()
  licenseDocumentUrl?: string;

  @IsOptional()
  commercialRegisterUrl?: string;

  @IsOptional()
  practicingLicenseUrl?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OperatingHourDto)
  operatingHours?: OperatingHourDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  facilities?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HolidayDto)
  holidays?: HolidayDto[];

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  deviceIds?: number[];

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  doctorIds?: number[];
}
