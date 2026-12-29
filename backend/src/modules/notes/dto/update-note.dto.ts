import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class UpdateNoteDto {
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
}
