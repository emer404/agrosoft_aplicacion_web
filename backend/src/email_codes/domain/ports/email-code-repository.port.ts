import { EmailCode, TipoEmailCode } from '../entities/email_code.entity';

export interface EmailCodeRepository {
  save(emailCode: EmailCode): Promise<EmailCode>;
  findById(id: number): Promise<EmailCode | null>;
  findByCodigo(codigo: string): Promise<EmailCode | null>;
  /**
   * Último código del usuario para ese tipo. Con `correo`, solo busca los
   * códigos enviados a ese correo concreto.
   */
  findByUsuarioIdAndTipo(
    usuarioId: number,
    tipo: TipoEmailCode,
    correo?: string,
  ): Promise<EmailCode | null>;
}

// Token de inyección — en TS las interfaces no existen en tiempo de ejecución,
// así que necesitamos un "token" para que NestJS sepa qué inyectar.
export const EMAIL_CODE_REPOSITORY = Symbol('EMAIL_CODE_REPOSITORY');
