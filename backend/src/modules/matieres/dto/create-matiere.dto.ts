import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../users/dto/transforms.js';

export class CreateMatiereDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nom!: string;
}
