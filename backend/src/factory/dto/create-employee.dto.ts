import { IsString, MinLength } from 'class-validator';

export class CreateEmployeeDto {
  /** Free-form founder instruction, e.g. "Create Finance AI". */
  @IsString()
  @MinLength(3)
  description: string;
}
