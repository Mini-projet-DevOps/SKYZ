import { IsNotEmpty, IsString, MaxLength, Validate } from 'class-validator';
import { AtLeastOneField } from '../../../common/validators/at-least-one-field.validator.js';
import { Optional, Trim } from '../../users/dto/transforms.js';

export class UpdateMatiereDto {
  @Optional()
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nom?: string;

  @Validate(AtLeastOneField)
  _atLeastOneField?: never;
}
