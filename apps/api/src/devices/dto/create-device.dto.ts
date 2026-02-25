import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';

export class CreateDeviceDto {
  @IsString()
  name: string;

  @IsString()
  country: string;

  @IsString()
  countryFlag: string;

  @IsNumber()
  @Min(1900)
  @Max(2100)
  releaseYear: number;

  @IsString()
  modelNumber: string;

  @IsOptional()
  @IsString()
  description?: string;
}
