import { IsInt, Min, Max, IsNotEmpty, IsDateString, IsBoolean, IsString, IsOptional, IsNumber } from 'class-validator';
import { Task } from './task.entity';

export class CreateTaskDto {
  @IsNotEmpty()
  title: string;

  @IsString()
  description: string;

  @IsInt()
  @Min(1)
  @Max(5)
  energy: number;

  @IsInt()
  @Min(1)
  time: number;

  @IsInt()
  @Min(1)
  @Max(5)
  priority: number;

  @IsInt()
  @IsOptional()
  parentTaskId?: number;

  // TODO: both properties need to have their date string validated
  @IsOptional()
  touchDate?: string;

  @IsOptional()
  dueDate?: string;

  @IsBoolean()
  @IsOptional()
  completed?: boolean;

  @IsNumber()
  @IsOptional()
  categoryId: number;
}

export class UpdateTaskDto {
  @IsNotEmpty()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  energy?: number;

  @IsInt()
  @Min(1)
  @IsOptional()
  time?: number;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  priority?: number;

  @IsInt()
  @IsOptional()
  parentTaskId?: number;

  // TODO: both properties need to have their date string validated
  @IsOptional()
  touchDate?: string;

  @IsOptional()
  dueDate?: string;

  @IsBoolean()
  @IsOptional()
  completed?: boolean;

  @IsNumber()
  @IsOptional()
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