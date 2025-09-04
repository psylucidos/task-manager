import { IsInt, IsNotEmpty, IsBoolean, IsString, IsOptional, IsNumber } from 'class-validator';

export class CreateTaskDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsInt()
  parentTaskId: number;
}

export class UpdateTaskDto {
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  title?: string;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @IsOptional()
  @IsInt()
  parentTaskId?: number;
}