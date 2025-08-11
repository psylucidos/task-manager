import { Controller, HttpCode, Post, Request, Body, UseGuards, ForbiddenException } from '@nestjs/common';
import { UsersService } from './users.service';
import { PasswordResetDto, TimezoneDto } from './users.dtos';
import { AuthGuard } from '@nestjs/passport';

@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('settimezone')
  @HttpCode(200)
  async updateTimezone(@Request() req, @Body() body: TimezoneDto): Promise<string> {
    const updatedUser = await this.usersService.updateTimezone(req.user, body.timezone);

    if (updatedUser) {
      return 'OK';
    } else {
      throw new Error('Error updating user timezone!');
    }
  }

  @Post('resetpw')
  @HttpCode(200)
  async resetPassword(@Request() req, @Body() body: PasswordResetDto): Promise<void> {
    if (body.email == req.user.email) {
      this.usersService.sendPasswordResetEmail(req.user);
    } else {
      throw new ForbiddenException('Email is not connected with user account!');
    }
  }
}