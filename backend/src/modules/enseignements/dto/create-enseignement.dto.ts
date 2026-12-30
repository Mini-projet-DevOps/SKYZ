import { IsInt, IsNumber, IsPositive, Max, Min } from 'class-validator';
import { Optional } from '../../users/dto/transforms.js';

export class CreateEnseignementDto {
  @IsInt()
  @Min(1)
  classeId!: number;

  @IsInt()
  @Min(1)
  matiereId!: number;

  @IsInt()
  @Min(1)
  enseignantId!: number;

  @Optional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(20)
  coefficient?: number;
}
