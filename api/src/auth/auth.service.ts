import { BadRequestException, Injectable } from '@nestjs/common';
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

  async validateUser(email: string, pass: string): Promise<Object | null> {
    const user: TaskManagerUser = await this.usersService.findOneByEmail(email);
    if (user && user.isEmailConfirmed && await bcrypt.compare(pass, user.password)) {
      const { password, ...result } = user;
      return result;
    } else {
      return null;
    }
  }

  async login(user: any): Promise<Object> {
    const payload: Object = { email: user.email, sub: user.id, timezone: user.timezone };
    return {
      access_token: this.jwtService.sign(payload),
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
}