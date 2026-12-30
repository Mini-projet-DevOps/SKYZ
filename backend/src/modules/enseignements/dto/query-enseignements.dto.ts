import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import { Optional } from '../../users/dto/transforms.js';

export class QueryEnseignementsDto {
  @Optional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  classeId?: number;

  @Optional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  matiereId?: number;

  @Optional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  enseignantId?: number;
}
