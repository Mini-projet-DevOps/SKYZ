import { IsNotEmpty, IsString, MaxLength, Validate } from 'class-validator';
import { AtLeastOneField } from '../../../common/validators/at-least-one-field.validator.js';
import { Optional, Trim } from '../../users/dto/transforms.js';

export class UpdateClasseDto {
  @Optional()
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nom?: string;

  @Optional()
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  niveau?: string;

  @Validate(AtLeastOneField)
  _atLeastOneField?: never;
}
