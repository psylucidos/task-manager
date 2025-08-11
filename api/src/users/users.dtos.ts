import { IsEmail, IsTimeZone} from 'class-validator';

export class TimezoneDto {
  @IsTimeZone()
  timezone: string;
}

export class PasswordResetDto {
  @IsEmail()
  email: string;
}
