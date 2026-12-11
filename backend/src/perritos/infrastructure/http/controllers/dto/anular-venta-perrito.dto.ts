import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class AnularVentaPerritoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  motivo: string;
}
