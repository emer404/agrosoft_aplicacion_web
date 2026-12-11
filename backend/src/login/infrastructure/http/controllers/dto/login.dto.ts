import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  @IsNotEmpty({ message: 'El correo es obligatorio' })
  correo!: string;

  @IsString({ message: 'La contraseña debe ser texto' })
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password!: string;

  /**
   * «Recordarme»: si es true, el token y la cookie duran más tiempo
   * (JWT_REMEMBER_EXPIRES_IN) en lugar de la vigencia normal de sesión.
   */
  @IsOptional()
  @IsBoolean({ message: 'recordarme debe ser verdadero o falso' })
  recordarme?: boolean;
}
