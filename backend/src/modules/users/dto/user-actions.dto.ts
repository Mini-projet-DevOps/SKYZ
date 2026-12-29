import {
  IsEnum,
  IsInt,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { Role } from '../../../generated/prisma/enums.js';

export class ChangePasswordDto {
  @IsString()
  @MaxLength(72)
  ancienMotDePasse!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  nouveauMotDePasse!: string;
}

export class ResetPasswordDto {
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  nouveauMotDePasse!: string;
}

export class ChangeRoleDto {
  @IsEnum(Role)
  role!: Role;
}

export class AssignClasseDto {
  /** `null` retire l'élève de sa classe. */
  @ValidateIf((_, value) => value !== null)
  @IsInt()
  @Min(1)
  classeId!: number | null;
}

export class LinkChildDto {
  @IsInt()
  @Min(1)
  enfantId!: number;
}
