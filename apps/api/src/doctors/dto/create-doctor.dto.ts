import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateDoctorDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  imagePath?: string;

  @IsString()
  degreeName: string;

  @IsNumber()
  @Min(0)
  yearsOfExperience: number;
}
