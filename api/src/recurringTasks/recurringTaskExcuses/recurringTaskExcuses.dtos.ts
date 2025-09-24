import { IsISO8601, IsNotEmpty, IsNumber, IsString, Matches } from 'class-validator';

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
  @Matches(/^\d+\s+(minute|minutes|hour|hours|day|days|week|weeks)$/, {
    message: 'Duration must be in the format like "1 minute", "2 hours", "3 weeks"',
  })
  duration: string;

  @IsNotEmpty()
  @IsNumber()
  recurringTaskId: number;
}

export class UpdateExcuseDto {
  @IsNotEmpty()
  @IsString()
  content: string;
}