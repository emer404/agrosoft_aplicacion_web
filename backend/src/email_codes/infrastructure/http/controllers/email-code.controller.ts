import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  BadRequestException,
  Inject,
  UseGuards,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Public } from '../../../../shared/auth/public.decorator';
import { Roles } from '../../../../shared/auth/roles.decorator';
import { EmailService } from '../../../../shared/email/email.service';
import { CreateEmailCodeUseCase } from '../../../application/use-cases/create-email-code.use-case';
import { GetEmailCodeUseCase } from '../../../application/use-cases/get-email-code.use-case';
import { VerifyEmailCodeUseCase } from '../../../application/use-cases/verify-email-code.use-case';
import { InvalidEmailCodeError } from '../../../domain/errors/invalid-email-code.error';
import {
  EMAIL_CODE_REPOSITORY,
  type EmailCodeRepository,
} from '../../../domain/ports/email-code-repository.port';
import { Usuario } from '../../../../usuarios/domain/entities/usuario';
import {
  USUARIO_REPOSITORY,
  type UsuarioRepositoryPort,
} from '../../../../usuarios/domain/ports/usuario-repository.port';
import { CreateEmailCodeDto } from './dto/create-email-code.dto';
import { VerifyEmailCodeDto } from './dto/verify-email-code.dto';
import { RateLimit } from '../../../../shared/auth/rate-limit.decorator';
import { RateLimitGuard } from '../../../../shared/auth/rate-limit.guard';
import { PROPOSITO_RESET_PASSWORD } from '../../../../usuarios/application/use-cases/restablecer-password.use-case';

const MINUTO = 60 * 1000;
const QUINCE_MINUTOS = 15 * MINUTO;
const EXPIRACION_MINUTOS = 15;

/** Respuesta única para no revelar si un correo está registrado. */
const MENSAJE_ENVIO =
  'Si el correo está registrado, recibirás un código en los próximos minutos.';

@Controller('email-codes')
export class EmailCodeController {
  constructor(
    private readonly createEmailCodeUseCase: CreateEmailCodeUseCase,
    private readonly getEmailCodeUseCase: GetEmailCodeUseCase,
    private readonly verifyEmailCodeUseCase: VerifyEmailCodeUseCase,
    private readonly emailService: EmailService,
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepositoryPort,
    @Inject(EMAIL_CODE_REPOSITORY)
    private readonly emailCodeRepository: EmailCodeRepository,
    private readonly jwtService: JwtService,
  ) {}

  // ─── POST /api/v1/email-codes ─────────────────────────────────────────────────
  /**
   * Genera un código de verificación/recuperación y lo envía por correo.
   *
   * El código NUNCA se devuelve en la respuesta: solo viaja al correo del
   * usuario. La respuesta es siempre la misma, exista o no la cuenta, para no
   * permitir enumerar correos registrados.
   */
  @Public()
  @UseGuards(RateLimitGuard)
  @RateLimit({ limite: 5, ventanaMs: QUINCE_MINUTOS })
  @Post()
  @HttpCode(HttpStatus.OK)
  async create(@Body() dto: CreateEmailCodeDto) {
    const correo = dto.correo.trim().toLowerCase();
    const usuario = await this.usuarioRepository.buscarPorCorreo(correo);

    if (!usuario) {
      return { message: MENSAJE_ENVIO };
    }

    // Si ya hay un código vigente para este mismo correo se reenvía ese mismo
    // (no se generan duplicados y el usuario que perdió el correo puede
    // recibirlo de nuevo). Un código del correo anterior no se reutiliza.
    const existente = await this.emailCodeRepository.findByUsuarioIdAndTipo(
      usuario.props.id,
      dto.tipo,
      correo,
    );

    let codigo: string;
    let expiresAt: Date;

    if (existente && existente.esValido()) {
      codigo = existente.codigo;
      expiresAt = existente.expiresAt;
    } else {
      codigo = Math.floor(100000 + Math.random() * 900000).toString();
      expiresAt = new Date(Date.now() + EXPIRACION_MINUTOS * MINUTO);
      await this.createEmailCodeUseCase.execute({
        usuarioId: usuario.props.id,
        correo,
        tipo: dto.tipo,
        codigo,
        expiresAt,
      });
    }

    await this.emailService.enviarCodigo({
      destinatario: correo,
      nombre: usuario.props.nombre,
      codigo,
      tipo: dto.tipo,
      expiraEnMinutos: Math.max(
        1,
        Math.ceil((expiresAt.getTime() - Date.now()) / MINUTO),
      ),
    });

    return { message: MENSAJE_ENVIO };
  }

  // ─── POST /api/v1/email-codes/verificar ──────────────────────────────────────
  /**
   * Verifica un código recibido por el usuario.
   * Los intentos están limitados por código (5) y por IP, y el código se
   * consume al validarse.
   */
  @Public()
  @UseGuards(RateLimitGuard)
  @RateLimit({ limite: 10, ventanaMs: QUINCE_MINUTOS })
  @Post('verificar')
  @HttpCode(HttpStatus.OK)
  async verify(@Body() dto: VerifyEmailCodeDto) {
    const correo = dto.correo.trim().toLowerCase();
    const usuario = await this.usuarioRepository.buscarPorCorreo(correo);

    if (!usuario) {
      throw new BadRequestException('Código inválido o expirado');
    }

    try {
      const resultado = await this.verifyEmailCodeUseCase.execute({
        usuarioId: usuario.props.id,
        correo,
        tipo: dto.tipo,
        codigo: dto.codigo,
      });

      // Confirmar el correo habilita la cuenta para iniciar sesión.
      if (dto.tipo === 'VERIFICACION' && !usuario.props.emailVerifiedAt) {
        await this.usuarioRepository.guardar(
          new Usuario({ ...usuario.props, emailVerifiedAt: new Date() }),
        );
      }

      // La recuperación entrega un token temporal para cambiar la contraseña
      // sin exponer el correo como prueba de identidad.
      if (dto.tipo === 'RECUPERACION') {
        const resetToken = await this.jwtService.signAsync(
          { sub: usuario.props.id, purpose: PROPOSITO_RESET_PASSWORD },
          { expiresIn: '15m' },
        );

        return { data: { ...resultado, resetToken } };
      }

      return { data: resultado };
    } catch (error) {
      if (error instanceof InvalidEmailCodeError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  // ─── GET /api/v1/email-codes/:id ─────────────────────────────────────────────
  @Roles('ADMIN')
  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number) {
    const emailCode = await this.getEmailCodeUseCase.findById(id);
    return { data: emailCode.toPublicJSON() };
  }

  // ─── GET /api/v1/email-codes/usuario/:usuarioId/tipo/:tipo ───────────────────
  /** Busca el código activo de un usuario para un tipo concreto */
  @Roles('ADMIN')
  @Get('usuario/:usuarioId/tipo/:tipo')
  async findByUsuarioAndTipo(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Param('tipo') tipo: 'VERIFICACION' | 'RECUPERACION',
  ) {
    const emailCode = await this.getEmailCodeUseCase.findByUsuarioIdAndTipo(
      usuarioId,
      tipo,
    );
    return { data: emailCode.toPublicJSON() };
  }
}
