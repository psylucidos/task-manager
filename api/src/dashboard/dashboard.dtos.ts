import { IsISO8601, IsNotEmpty, IsString } from 'class-validator';

export class DateRangeDto {
  @IsNotEmpty()
  @IsString()
  @IsISO8601()
  startDate: string;

  @IsNotEmpty()
  @IsString()
  @IsISO8601()
  endDate: string;
}