import { IsEmail, IsIn } from 'class-validator';
import type { TipoEmailCode } from '../../../../domain/entities/email_code.entity';

/**
 * DTO para generar un código de verificación/recuperación por email.
 *
 * Basado en la tabla `email_codes`:
 *   usuarioId  integer      FK → usuarios.id
 *   correo     varchar(255) correo al que se envía (queda ligado al código)
 *   tipo       varchar(20)  'VERIFICACION' | 'RECUPERACION'
 *   code       varchar(6)   código numérico de 6 dígitos
 *   expiresAt  timestamp    fecha de expiración (obligatoria, debe ser futura)
 *
 * El cliente envía el correo de la cuenta; el backend resuelve el usuarioId
 * internamente para que nadie pueda pedir códigos de cuentas arbitrarias.
 */
export class CreateEmailCodeDto {
  /** Correo de la cuenta que recibirá el código */
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  correo: string;

  @IsIn(['VERIFICACION', 'RECUPERACION'], {
    message: "El tipo debe ser 'VERIFICACION' o 'RECUPERACION'",
  })
  tipo: TipoEmailCode;
}
