import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { UsersService } from '../users/users.service';
import { User, UserStatus } from '../users/entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { Otp, OtpType } from './entities/otp.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectRepository(RefreshToken)
    private refreshTokenRepository: Repository<RefreshToken>,
    @InjectRepository(Otp)
    private otpRepository: Repository<Otp>,
  ) {}

  async register(registerDto: RegisterDto) {
    const user = await this.usersService.create({
      email: registerDto.email,
      password: registerDto.password,
    });

    await this.generateAndSendOtp(user.id, OtpType.EMAIL_VERIFICATION);

    return {
      message: 'Registration successful. Please check your email for verification code.',
      userId: user.id,
      email: user.email,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.usersService.validatePassword(
      user,
      loginDto.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.emailVerified) {
      throw new UnauthorizedException('Email not verified. Please verify your email first.');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException(
        `Account is ${user.status}. Please contact support.`,
      );
    }

    return this.generateTokens(user);
  }

  async adminLogin(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);

    if (!user || user.role !== 'super_admin') {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    const isPasswordValid = await this.usersService.validatePassword(
      user,
      loginDto.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Admin account is not active');
    }

    return this.generateTokens(user);
  }

  async verifyEmail(userId: number, code: string) {
    const otp = await this.otpRepository.findOne({
      where: {
        userId,
        code,
        type: OtpType.EMAIL_VERIFICATION,
        used: false,
      },
    });

    if (!otp) {
      throw new BadRequestException('Invalid or expired verification code');
    }

    if (new Date() > otp.expiresAt) {
      throw new BadRequestException('Verification code has expired');
    }

    await this.otpRepository.update(otp.id, { used: true });
    await this.usersService.updateEmailVerified(userId);
    await this.usersService.updateStatus(userId, UserStatus.ACTIVE);

    return { message: 'Email verified successfully' };
  }

  async resendOtp(userId: number) {
    await this.otpRepository.update(
      { userId, used: false },
      { used: true },
    );

    await this.generateAndSendOtp(userId, OtpType.EMAIL_VERIFICATION);

    return { message: 'Verification code sent' };
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      return { message: 'If the email exists, a reset code will be sent' };
    }

    await this.generateAndSendOtp(user.id, OtpType.PASSWORD_RESET);

    return { message: 'If the email exists, a reset code will be sent' };
  }

  async resetPassword(email: string, code: string, newPassword: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new BadRequestException('Invalid reset code');
    }

    const otp = await this.otpRepository.findOne({
      where: {
        userId: user.id,
        code,
        type: OtpType.PASSWORD_RESET,
        used: false,
      },
    });

    if (!otp || new Date() > otp.expiresAt) {
      throw new BadRequestException('Invalid or expired reset code');
    }

    await this.otpRepository.update(otp.id, { used: true });
    await this.usersService.updatePassword(user.id, newPassword);

    return { message: 'Password reset successfully' };
  }

  async refreshTokens(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const storedToken = await this.refreshTokenRepository.findOne({
        where: { userId: payload.sub, revoked: false },
      });

      if (!storedToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const tokenHash = await bcrypt.hash(refreshToken, 10);
      const isValid = await bcrypt.compare(refreshToken, storedToken.tokenHash);

      if (!isValid || new Date() > storedToken.expiresAt) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      await this.refreshTokenRepository.update(storedToken.id, { revoked: true });

      const user = await this.usersService.findById(payload.sub);
      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: number) {
    await this.refreshTokenRepository.update(
      { userId, revoked: false },
      { revoked: true },
    );

    return { message: 'Logged out successfully' };
  }

  private async generateTokens(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_ACCESS_SECRET'),
      expiresIn: this.configService.get('JWT_ACCESS_EXPIRATION', '15m'),
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION', '7d'),
    });

    const tokenHash = await bcrypt.hash(refreshToken, 10);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.refreshTokenRepository.save({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    };
  }

  private async generateAndSendOtp(userId: number, type: OtpType) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    await this.otpRepository.save({
      userId,
      code,
      type,
      expiresAt,
    });

    console.log(`OTP for user ${userId}: ${code}`);
  }

  async validateUser(userId: number): Promise<User> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }
}
