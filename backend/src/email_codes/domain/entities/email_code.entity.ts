import { InvalidEmailCodeError } from '../errors/invalid-email-code.error';
import { EmailCodeExpiredError } from '../errors/email-code-expired.error';

export type TipoEmailCode = 'VERIFICACION' | 'RECUPERACION';

export interface EmailCodePublicView {
  id: number | null;
  usuarioId: number;
  /** Correo al que se envió este código; null en códigos anteriores al cambio. */
  correo: string | null;
  tipo: TipoEmailCode;
  expiresAt: Date;
  usado: boolean;
  intentosRestantes: number;
}

export interface CreateEmailCodeInput {
  usuarioId: number;
  correo: string;
  codigo: string;
  tipo: TipoEmailCode;
  expiresAt: Date;
}

const CODIGO_REGEX = /^\d{6}$/;
const CORREO_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Intentos de verificación permitidos antes de invalidar el código. */
export const MAX_INTENTOS_VERIFICACION = 5;

export class EmailCode {
  constructor(
    public readonly id: number | null,
    public readonly usuarioId: number,
    /**
     * Correo concreto al que se envió el código. La verificación exige que
     * coincida con el correo del intento: un código enviado al correo anterior
     * no sirve para confirmar el nuevo.
     */
    public readonly correo: string | null,
    public readonly codigo: string,
    public readonly tipo: TipoEmailCode,
    public readonly expiresAt: Date,
    public usedAt: Date | null,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public deletedAt: Date | null,
    public intentosFallidos: number = 0,
  ) {}

  /**
   * Reglas de negocio:
   * - el código pertenece a un usuario con ID válido.
   * - el código es numérico de 6 dígitos.
   * - no puede crearse un código ya vencido.
   */
  static create(input: CreateEmailCodeInput): EmailCode {
    if (!Number.isInteger(input.usuarioId) || input.usuarioId <= 0) {
      throw new InvalidEmailCodeError(
        'El usuario es obligatorio y debe tener un ID válido',
      );
    }

    const correo = input.correo?.trim().toLowerCase();
    if (!correo || !CORREO_REGEX.test(correo)) {
      throw new InvalidEmailCodeError(
        'El correo al que se envía el código es obligatorio y debe ser válido',
      );
    }

    const codigo = input.codigo?.trim();
    if (!codigo || !CODIGO_REGEX.test(codigo)) {
      throw new InvalidEmailCodeError(
        'El código debe ser numérico de 6 dígitos',
      );
    }

    if (
      !(input.expiresAt instanceof Date) ||
      Number.isNaN(input.expiresAt.getTime())
    ) {
      throw new InvalidEmailCodeError(
        'La fecha de expiración del código es obligatoria',
      );
    }

    if (input.expiresAt.getTime() <= Date.now()) {
      throw new InvalidEmailCodeError(
        'El código no puede estar vencido al momento de crearlo',
      );
    }

    const now = new Date();

    return new EmailCode(
      null,
      input.usuarioId,
      correo,
      codigo,
      input.tipo,
      input.expiresAt,
      null,
      now,
      now,
      null,
      0,
    );
  }

  estaExpirado(): boolean {
    return this.expiresAt.getTime() <= Date.now();
  }

  /** El código quedó inutilizable por demasiados intentos fallidos. */
  bloqueado(): boolean {
    return this.intentosFallidos >= MAX_INTENTOS_VERIFICACION;
  }

  intentosRestantes(): number {
    return Math.max(0, MAX_INTENTOS_VERIFICACION - this.intentosFallidos);
  }

  /** El código solo puede usarse para el correo al que fue enviado. */
  fueEnviadoA(correo: string): boolean {
    return (
      this.correo != null &&
      this.correo === correo.trim().toLowerCase()
    );
  }

  esValido(): boolean {
    return (
      !this.usedAt &&
      !this.deletedAt &&
      !this.estaExpirado() &&
      !this.bloqueado()
    );
  }

  /** Suma un intento fallido; al llegar al máximo el código deja de ser válido. */
  registrarIntentoFallido(): void {
    if (this.usedAt) {
      throw new InvalidEmailCodeError('El código ya fue utilizado');
    }
    if (this.deletedAt) {
      throw new InvalidEmailCodeError('El código fue eliminado');
    }
    if (this.estaExpirado()) {
      throw new EmailCodeExpiredError();
    }
    this.intentosFallidos += 1;
    this.updatedAt = new Date();
  }

  marcarUsado(): void {
    if (this.usedAt) {
      throw new InvalidEmailCodeError('El código ya fue utilizado');
    }
    if (this.deletedAt) {
      throw new InvalidEmailCodeError('El código fue eliminado');
    }
    if (this.bloqueado()) {
      throw new InvalidEmailCodeError(
        'El código fue bloqueado por demasiados intentos fallidos',
      );
    }
    if (this.estaExpirado()) {
      throw new EmailCodeExpiredError();
    }
    this.usedAt = new Date();
    this.updatedAt = new Date();
  }

  eliminar(): void {
    if (this.deletedAt) {
      throw new InvalidEmailCodeError('El código ya fue eliminado');
    }
    this.deletedAt = new Date();
    this.updatedAt = new Date();
  }

  /**
   * Representación segura para respuestas HTTP: nunca incluye el código.
   */
  toPublicJSON(): EmailCodePublicView {
    return {
      id: this.id,
      usuarioId: this.usuarioId,
      correo: this.correo,
      tipo: this.tipo,
      expiresAt: this.expiresAt,
      usado: this.usedAt != null,
      intentosRestantes: this.intentosRestantes(),
    };
  }
}
