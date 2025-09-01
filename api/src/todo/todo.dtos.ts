import { Min, Max, IsNumber} from 'class-validator';

export class TodoDto {
  @IsNumber()
  @Min(1)
  @Max(5)
  time: number;

  @IsNumber()
  @Min(1)
  @Max(5)
  energy: number;

  @IsNumber({}, { each: true })
  excludedProjectIds: number[];
}