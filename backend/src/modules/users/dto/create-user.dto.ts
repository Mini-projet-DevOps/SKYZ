import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  Min,
} from 'class-validator';
import { Role } from '../../../generated/prisma/enums.js';
import { NormalizeEmail, Optional, Trim } from './transforms.js';

export class CreateUserDto {
  @NormalizeEmail()
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  motDePasse!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  nom!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  prenom!: string;

  @Optional()
  @IsEnum(Role)
  role?: Role;

  /** Réservé aux élèves. */
  @Optional()
  @IsInt()
  @Min(1)
  classeId?: number;
}
