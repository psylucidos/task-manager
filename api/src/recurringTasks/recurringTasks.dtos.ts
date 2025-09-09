import { IsInt, Min, Max, IsNotEmpty, IsBoolean, IsString, IsOptional, IsNumber, IsISO8601, IsArray, ArrayMinSize, ArrayMaxSize } from 'class-validator';
import { RecurringTask } from './recurringTask.entity';

export class CreateRecurringTaskDto {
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

  @IsString()
  @IsISO8601() // ensure date format is correct
  startDate: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(7)
  selectedDays?: string[];

  @IsString()
  interval: string;

  @IsNumber()
  @IsOptional()
  projectId: number;
}

export class UpdateRecurringTaskDto {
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
  startDate?: string;

  @IsOptional()
  @IsString()
  interval?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(7)
  selectedDays?: string[];

  @IsOptional()
  @IsBoolean()
  permanentlyCompleted: boolean;

  @IsOptional()
  @IsNumber()
  @IsOptional()
  projectId?: number;
}

export class CompleteRecurringTaskDto {
  @IsString()
  @IsISO8601()
  date: string;
}

export interface RecurringTaskWithExcuseData extends RecurringTask {
  dueDate: string;
  completed: boolean;
  excused: boolean;
  excuseExpiresAt: string | null;
}