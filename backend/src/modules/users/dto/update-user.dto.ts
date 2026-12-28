import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  Validate,
} from 'class-validator';
import { AtLeastOneField } from '../../../common/validators/at-least-one-field.validator.js';
import { NormalizeEmail, Optional, Trim } from './transforms.js';

/** Mise à jour de son propre profil. */
export class UpdateProfileDto {
  @Optional()
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  nom?: string;

  @Optional()
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  prenom?: string;

  @Validate(AtLeastOneField)
  _atLeastOneField?: never;
}

/** Mise à jour par un administrateur. */
export class UpdateUserDto extends UpdateProfileDto {
  @Optional()
  @NormalizeEmail()
  @IsEmail()
  email?: string;
}
