import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

/**
 * Datos que un usuario puede cambiar de su propia cuenta.
 *
 * No incluye `rolId` ni `estado`: esos campos son solo para administradores
 * (PATCH /usuarios/:id). Todos los campos son opcionales porque solo se
 * aplica lo que llega.
 */
export class ActualizarPerfilDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre no puede quedar vacío' })
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El apellido no puede quedar vacío' })
  @MaxLength(100)
  apellido?: string;

  @IsOptional()
  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @MaxLength(150)
  correo?: string;
}
