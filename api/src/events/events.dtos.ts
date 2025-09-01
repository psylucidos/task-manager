import { IsInt, Min, Max, IsNotEmpty, IsBoolean, IsString, IsOptional, IsNumber, IsISO8601, IsMilitaryTime } from 'class-validator';
import { Event } from './event.entity';

export class CreateEventDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsInt()
  @Min(1)
  @Max(5)
  priority: number;

  @IsString()
  @IsISO8601()
  startTime: string;

  @IsString()
  @IsISO8601()
  endTime: string;

  @IsOptional()
  @IsNumber()
  parentTaskId?: number;

  @IsOptional()
  @IsNumber()
  projectId: number;
}

export class UpdateEventDto {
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
  priority?: number;

  @IsOptional()
  @IsString()
  @IsISO8601()
  startTime?: string;

  @IsOptional()
  @IsString()
  @IsISO8601()
  endTime?: string;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @IsOptional()
  @IsNumber()
  parentTaskId?: number;

  @IsOptional()
  @IsNumber()
  projectId?: number;
}

export interface EventWithExcuseData extends Event {
  excused: boolean;
  excuseExpiresAt: string | null;
}