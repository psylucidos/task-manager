import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateExcuseDto {
  @IsNotEmpty()
  @IsString()
  content: string;

  @IsNotEmpty()
  @IsString()
  date: string;

  @IsNotEmpty()
  @IsNumber()
  taskId: number;
}

export class UpdateExcuseDto {
  @IsNotEmpty()
  @IsString()
  content: string;
}