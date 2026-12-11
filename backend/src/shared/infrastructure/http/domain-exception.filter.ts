import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  AccesoDenegadoError,
  ConflictoError,
  DomainError,
  NoEncontradoError,
} from '../../domain/errors/domain.error';

interface PgError {
  code?: string;
  constraint?: string;
  detail?: string;
}

/**
 * Traduce errores del dominio y de PostgreSQL a respuestas HTTP claras.
 * Así el escritorio, la web y n8n reciben 400/404/409 con un mensaje útil
 * en lugar de un 500 genérico cuando falla una restricción de la base.
 */
@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      res.status(exception.getStatus()).json(exception.getResponse());
      return;
    }

    if (exception instanceof DomainError) {
      const status =
        exception instanceof NoEncontradoError
          ? HttpStatus.NOT_FOUND
          : exception instanceof ConflictoError
            ? HttpStatus.CONFLICT
            : exception instanceof AccesoDenegadoError
              ? HttpStatus.FORBIDDEN
              : HttpStatus.BAD_REQUEST;
      res.status(status).json({
        statusCode: status,
        error: exception.name,
        message: exception.message,
      });
      return;
    }

    const pg = (exception as { driverError?: PgError })?.driverError ??
      (exception as PgError);
    const mapa: Record<string, [number, string]> = {
      '23505': [HttpStatus.CONFLICT, 'Ya existe un registro con ese valor único'],
      '23503': [HttpStatus.CONFLICT, 'El registro relacionado no existe o está en uso'],
      '23514': [HttpStatus.BAD_REQUEST, 'El dato no cumple una regla de la base de datos'],
      '23502': [HttpStatus.BAD_REQUEST, 'Falta un campo obligatorio'],
      '22P02': [HttpStatus.BAD_REQUEST, 'Formato de dato inválido'],
      '22003': [HttpStatus.BAD_REQUEST, 'Número fuera de rango'],
      '22001': [HttpStatus.BAD_REQUEST, 'Texto demasiado largo'],
    };
    const conocido = pg?.code ? mapa[pg.code] : undefined;
    if (conocido) {
      const [status, message] = conocido;
      res.status(status).json({
        statusCode: status,
        error: 'DatabaseError',
        message,
        codigo: pg.code,
        restriccion: pg.constraint,
        detalle: pg.detail,
      });
      return;
    }

    this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: 500,
      error: 'InternalServerError',
      message: 'Error interno del servidor',
    });
  }
}
