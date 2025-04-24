import { IsInt, Min, Max, IsNotEmpty, IsBoolean, IsString, IsOptional, IsNumber, IsISO8601 } from 'class-validator';
import { Task } from './task.entity';

export class CreateTaskDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsInt()
  @Min(1)
  @Max(5)
  energy: number;

  @IsInt()
  @Min(1)
  @Max(5)
  time: number;

  @IsInt()
  @Min(1)
  @Max(5)
  priority: number;

  @IsOptional()
  @IsInt()
  parentTaskId?: number;

  @IsOptional()
  @IsString()
  @IsISO8601() // ensure date format is correct
  dueDate?: string;

  @IsNumber()
  @IsOptional()
  categoryId: number;
}

export class UpdateTaskDto {
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  energy?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  time?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  priority?: number;

  @IsOptional()
  @IsInt()
  parentTaskId?: number;

  @IsOptional()
  @IsString()
  @IsISO8601() // ensure date format is correct
  touchDate?: string;

  @IsOptional()
  @IsString()
  @IsISO8601() // ensure date format is correct
  dueDate?: string;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @IsOptional()
  @IsNumber()
  categoryId?: number;
}

export class RequirmentsDto {
  @IsNumber()
  @Min(1)
  @Max(5)
  time: number;

  @IsNumber()
  @Min(1)
  @Max(5)
  energy: number;
}

type TaskWithoutSubtasks = Omit<Task, 'subtasks'>;

export interface NormalizedTask extends TaskWithoutSubtasks {
  subtaskIds: number[];
}