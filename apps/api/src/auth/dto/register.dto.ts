import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'clinic@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SecurePassword123!', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  password: string;

  @ApiProperty({ example: 'My Clinic Name' })
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  clinicName: string;

  @ApiProperty({ example: '+1234567890' })
  @IsString()
  phone: string;
}
