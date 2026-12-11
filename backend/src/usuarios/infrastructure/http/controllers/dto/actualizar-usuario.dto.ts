import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

/** Todos los campos son opcionales: solo se aplica lo que llega. */
export class ActualizarUsuarioDto {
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

  @IsOptional()
  @IsInt({ message: 'El rol debe ser un número entero' })
  @Min(1, { message: 'El rol debe ser un ID válido' })
  rolId?: number;

  @IsOptional()
  @IsIn(['ACTIVO', 'INACTIVO'], {
    message: 'El estado debe ser ACTIVO o INACTIVO',
  })
  estado?: 'ACTIVO' | 'INACTIVO';
}
