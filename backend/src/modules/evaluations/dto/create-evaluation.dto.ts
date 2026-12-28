import { IsDateString, IsEnum, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum TypeEvaluationDto {
  DEVOIR = 'DEVOIR',
  COMPOSITION = 'COMPOSITION',
  CONTROLE = 'CONTROLE',
}

export class CreateEvaluationDto {
  @ApiProperty({ example: 'Composition de Mathématiques' })
  @IsString()
  titre!: string;

  @ApiProperty({ enum: TypeEvaluationDto, default: TypeEvaluationDto.DEVOIR })
  @IsEnum(TypeEvaluationDto)
  @IsOptional()
  type?: TypeEvaluationDto;

  @ApiProperty({ example: '2026-12-28T09:00:00.000Z' })
  @IsDateString()
  date!: string;

  @ApiProperty({ example: 2.0, default: 1.0 })
  @IsNumber()
  @Min(0.5)
  @IsOptional()
  coefficient?: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  enseignementId!: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  trimestreId!: number;
}
