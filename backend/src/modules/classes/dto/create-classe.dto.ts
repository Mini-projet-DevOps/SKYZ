import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../users/dto/transforms.js';

export class CreateClasseDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nom!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  niveau!: string;
}
