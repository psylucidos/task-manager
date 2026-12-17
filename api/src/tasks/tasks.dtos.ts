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
  projectId: number;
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
  dueDate?: string;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @IsOptional()
  @IsNumber()
  projectId?: number;
}

type TaskWithoutSubtasks = Omit<Task, 'subtasks'>;

export interface NormalizedTask extends TaskWithoutSubtasks {
  subtaskIds: number[];
  completedSubtaskIds: number[];
  excused: boolean;
  excuseExpiresAt: string | null;
}

export interface TaskWithExcuseData extends Task {
  excused: boolean;
  excuseExpiresAt: string | null;
}