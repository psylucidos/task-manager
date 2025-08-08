import { Controller, Post, Body, Get, UnauthorizedException, Query, BadRequestException, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, ResetPasswordDto } from './auth.dto';
import { verify } from 'jsonwebtoken';
import { JwtRefreshGuard } from './jwt-refresh.guard';

interface EmailConfirmationJWT {
  email: string
}

interface PasswordResetJWT {
  email: string
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('register')
  async register(@Body() body: RegisterDto) {
    if (body.key === process.env.ALPHAKEY) {
      return this.authService.register(body.email.toLocaleLowerCase(), body.password);
    } else {
      throw new UnauthorizedException('Invalid key!');
    }
  }

  @Post('login')
  async login(@Body() body: LoginDto) {
    const user = await this.authService.validateUser(body.email.toLocaleLowerCase(), body.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials!');
    } else {
      return this.authService.login(user);
    }
  }

  @Post('refresh')
  @UseGuards(JwtRefreshGuard)
  refresh(@Req() req) {
    const user = req.user;
    return this.authService.getNewAccessToken(user);
  }

  @Get('confirm')
  async confirmEmail(@Query('token') token: string) {
    try {
      const payload: EmailConfirmationJWT = verify(token, process.env.EMAIL_CONFIRM_SECRET) as EmailConfirmationJWT;
      await this.authService.confirmEmail(payload.email);
      return { message: 'Email confirmed successfully' };
    } catch (e) {
      throw new BadRequestException('Invalid or expired token!');
    }
  }

  @Post('reset')
  async resetPassword(@Query('token') token: string, @Body() body: ResetPasswordDto) {
    try {
      const payload: PasswordResetJWT = verify(token, process.env.PASSWORD_RESET_SECRET) as PasswordResetJWT;
      await this.authService.resetPassword(payload.email, body.password);
      return { message: 'Password reset successfully' };
    } catch (e) {
      throw new BadRequestException('Invalid or expired token!');
    }
  }
}