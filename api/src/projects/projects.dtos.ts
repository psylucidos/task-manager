import { IsNotEmpty, IsString } from 'class-validator';

export class CreateProjectDto {
  @IsNotEmpty()
  @IsString()
  name: string;
}

export class UpdateProjectDto {
  @IsNotEmpty()
  @IsString()
  name: string;
}