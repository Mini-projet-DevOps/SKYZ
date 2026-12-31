import {
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Optional, Trim } from '../../users/dto/transforms.js';

export class CreateTrimestreDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nom!: string;

  @IsISO8601({ strict: true })
  dateDebut!: string;

  @IsISO8601({ strict: true })
  dateFin!: string;

  @Optional()
  @IsInt()
  @Min(1)
  @Max(10)
  maxEvaluationsParJour?: number;
}
