import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CrearUsuarioDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(100)
  nombre!: string;

  @IsString()
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  @MaxLength(100)
  apellido!: string;

  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @MaxLength(150)
  correo!: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(72, { message: 'La contraseña no puede superar 72 caracteres' })
  password!: string;

  /**
   * Rol a asignar. Solo lo honra la creación cuando la petición viene de un
   * administrador autenticado; el registro público siempre recibe el rol por
   * defecto (ver CrearUsuarioUseCase).
   */
  @IsOptional()
  @IsInt({ message: 'El rol debe ser un número entero' })
  @Min(1, { message: 'El rol debe ser un ID válido' })
  rolId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  identificacion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  idFicha?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  programaFormacionId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  telefono?: string;
}
