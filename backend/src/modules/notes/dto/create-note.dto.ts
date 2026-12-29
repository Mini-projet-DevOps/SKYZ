import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateNoteDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  valeur?: number | null;

  @IsOptional()
  @IsBoolean()
  estAbsent?: boolean;

  @IsOptional()
  @IsString()
  appreciation?: string;

  @IsInt()
  @Min(1)
  evaluationId: number;

  @IsInt()
  @Min(1)
  eleveId: number;
}
