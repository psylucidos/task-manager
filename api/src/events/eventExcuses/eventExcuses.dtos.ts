import { IsISO8601, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateExcuseDto {
  @IsNotEmpty()
  @IsString()
  content: string;

  @IsNotEmpty()
  @IsString()
  @IsISO8601()
  date: string;

  @IsNotEmpty()
  @IsString()
  duration: string;

  @IsNotEmpty()
  @IsNumber()
  eventId: number;
}

export class UpdateExcuseDto {
  @IsNotEmpty()
  @IsString()
  content: string;
}