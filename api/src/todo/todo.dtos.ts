import { Min, Max, IsString, IsNumber, IsISO8601 } from 'class-validator';

export class TodoFilteredDto {
  @IsNumber()
  @Min(1)
  @Max(5)
  time: number;

  @IsNumber()
  @Min(1)
  @Max(5)
  energy: number;
}