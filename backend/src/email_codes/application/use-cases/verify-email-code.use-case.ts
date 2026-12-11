import { Inject, Injectable } from '@nestjs/common';
import { TipoEmailCode } from '../../domain/entities/email_code.entity';
import {
  EMAIL_CODE_REPOSITORY,
  type EmailCodeRepository,
} from '../../domain/ports/email-code-repository.port';
import { InvalidEmailCodeError } from '../../domain/errors/invalid-email-code.error';
import { EmailCodeMaxAttemptsError } from '../../domain/errors/email-code-max-attempts.error';

export interface VerifyEmailCodeInput {
  usuarioId: number;
  /** Correo desde el que se intenta verificar; debe ser el del envío. */
  correo: string;
  tipo: TipoEmailCode;
  codigo: string;
}

export interface VerifyEmailCodeOutput {
  valido: true;
  usuarioId: number;
  tipo: TipoEmailCode;
  expiresAt: Date;
}

@Injectable()
export class VerifyEmailCodeUseCase {
  constructor(
    @Inject(EMAIL_CODE_REPOSITORY)
    private readonly emailCodeRepository: EmailCodeRepository,
  ) {}

  /**
   * Verifica el código de un usuario y tipo concretos.
   *
   * Seguridad:
   * - Limita los intentos fallidos: al llegar a MAX_INTENTOS_VERIFICACION el
   *   código queda bloqueado y hay que solicitar uno nuevo.
   * - Consume el código al validarlo, así no puede reutilizarse.
   * - Solo acepta el código enviado a ese correo: uno emitido para un correo
   *   anterior no confirma el nuevo.
   * - Devuelve mensajes idénticos para código inexistente, expirado o usado,
   *   para no revelar qué códigos existen.
   */
  async execute(input: VerifyEmailCodeInput): Promise<VerifyEmailCodeOutput> {
    const correo = input.correo.trim().toLowerCase();

    const emailCode = await this.emailCodeRepository.findByUsuarioIdAndTipo(
      input.usuarioId,
      input.tipo,
      correo,
    );

    if (!emailCode || !emailCode.fueEnviadoA(correo)) {
      throw new InvalidEmailCodeError('Código inválido o expirado');
    }

    if (emailCode.bloqueado()) {
      throw new EmailCodeMaxAttemptsError();
    }

    if (!emailCode.esValido()) {
      throw new InvalidEmailCodeError('Código inválido o expirado');
    }

    if (emailCode.codigo !== input.codigo?.trim()) {
      emailCode.registrarIntentoFallido();
      await this.emailCodeRepository.save(emailCode);

      if (emailCode.bloqueado()) {
        throw new EmailCodeMaxAttemptsError();
      }
      throw new InvalidEmailCodeError('Código inválido o expirado');
    }

    emailCode.marcarUsado();
    await this.emailCodeRepository.save(emailCode);

    return {
      valido: true,
      usuarioId: emailCode.usuarioId,
      tipo: emailCode.tipo,
      expiresAt: emailCode.expiresAt,
    };
  }
}
