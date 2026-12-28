import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Role } from '../../../generated/prisma/enums.js';
import { Optional, Trim } from './transforms.js';

export class QueryUsersDto {
  @Optional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @Optional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @Optional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;

  @Optional()
  @IsEnum(Role)
  role?: Role;

  @Optional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  classeId?: number;

  @Optional()
  @IsIn(['nom', 'prenom', 'email', 'createdAt'])
  sortBy: 'nom' | 'prenom' | 'email' | 'createdAt' = 'createdAt';

  @Optional()
  @IsIn(['asc', 'desc'])
  order: 'asc' | 'desc' = 'desc';
}
