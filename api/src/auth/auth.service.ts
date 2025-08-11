import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { sign } from 'jsonwebtoken';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { TaskManagerUser } from '../users/user.entity';
import { MailService } from '../mail.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService
  ) {}

  async validateUser(email: string, pass: string): Promise<Object> {
    const user: TaskManagerUser = await this.usersService.findOneByEmail(email);
    if (user && await bcrypt.compare(pass, user.password)) {
      if (user.isEmailConfirmed) {
        const { password, ...result } = user;
        return result;
      } else {
        const token: string = sign(
          { email: user.email },
          process.env.EMAIL_CONFIRM_SECRET,
          { expiresIn: '1d' },
        );
        this.mailService.sendConfirmationEmail(email, token);
        throw new BadRequestException('User Email Not Confirmed!');
      }
    } else {
      throw new UnauthorizedException('Invalid Credentials!');
    }
  }

  async login(user: any): Promise<Object> {
    const payload: Object = { email: user.email, id: user.id, timezone: user.timezone };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: '30d',
    });
    
    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      timezone: user.timezone,
    };
  }

  async getNewAccessToken(user: any) {
    const payload: Object = { email: user.email, id: user.id, timezone: user.timezone };

    const accessToken = this.jwtService.sign(payload);
    
    return {
      access_token: accessToken,
    };
  }

  async register(email: string, password: string): Promise<TaskManagerUser> {
    const existingUser: TaskManagerUser = await this.usersService.findOneByEmail(email);
    
    if (!existingUser) {
      const createdUser = await this.usersService.createUser(email, password);

      if (createdUser) {
        const token: string = sign(
          { email: createdUser.email },
          process.env.EMAIL_CONFIRM_SECRET,
          { expiresIn: '1d' },
        );
        this.mailService.sendConfirmationEmail(email, token);
        return createdUser;
      } else {
        return createdUser;
      }
    } else {
      throw new BadRequestException('Email already registered!');
    }
  }

  async confirmEmail(email: string): Promise<TaskManagerUser> {
    return this.usersService.confirmEmail(email);
  }

  async resetPassword(email: string, newPassword: string): Promise<TaskManagerUser> {
    return this.usersService.resetPassword(email, newPassword);
  }
}