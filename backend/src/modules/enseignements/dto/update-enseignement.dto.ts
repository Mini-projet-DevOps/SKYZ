import {
  IsInt,
  IsNumber,
  IsPositive,
  Max,
  Min,
  Validate,
} from 'class-validator';
import { AtLeastOneField } from '../../../common/validators/at-least-one-field.validator.js';
import { Optional } from '../../users/dto/transforms.js';

/** La classe et la matière ne changent pas : supprimer puis recréer. */
export class UpdateEnseignementDto {
  @Optional()
  @IsInt()
  @Min(1)
  enseignantId?: number;

  @Optional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(20)
  coefficient?: number;

  @Validate(AtLeastOneField)
  _atLeastOneField?: never;
}
