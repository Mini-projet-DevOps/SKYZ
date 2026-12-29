import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class NoteSaisieDto {
  @IsInt()
  @Min(1)
  eleveId: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  valeur?: number | null;

  @IsBoolean()
  estAbsent: boolean;

  @IsOptional()
  @IsString()
  appreciation?: string;
}

export class EnregistrerNotesDto {
  @IsInt()
  @Min(1)
  evaluationId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NoteSaisieDto)
  notes: NoteSaisieDto[];
}
