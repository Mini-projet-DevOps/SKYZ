import {
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
  Validate,
} from 'class-validator';
import { AtLeastOneField } from '../../../common/validators/at-least-one-field.validator.js';
import { Optional, Trim } from '../../users/dto/transforms.js';

export class UpdateTrimestreDto {
  @Optional()
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nom?: string;

  @Optional()
  @IsISO8601({ strict: true })
  dateDebut?: string;

  @Optional()
  @IsISO8601({ strict: true })
  dateFin?: string;

  @Optional()
  @IsInt()
  @Min(1)
  @Max(10)
  maxEvaluationsParJour?: number;

  @Validate(AtLeastOneField)
  _atLeastOneField?: never;
}
