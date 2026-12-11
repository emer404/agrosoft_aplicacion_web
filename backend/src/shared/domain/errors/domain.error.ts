/**
 * Errores del dominio. No dependen de NestJS: el filtro global
 * (DomainExceptionFilter) los traduce a respuestas HTTP.
 */
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

/** Regla de negocio incumplida → 400. */
export class ReglaNegocioError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = 'ReglaNegocioError';
  }
}

/** Recurso inexistente → 404. */
export class NoEncontradoError extends DomainError {
  constructor(recurso: string, id?: number | string) {
    super(
      id === undefined
        ? `${recurso} no encontrado`
        : `${recurso} con id ${id} no encontrado`,
    );
    this.name = 'NoEncontradoError';
  }
}

/** Conflicto con el estado actual (duplicado, en uso...) → 409. */
export class ConflictoError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictoError';
  }
}

/** Sin permiso para operar sobre el recurso → 403. */
export class AccesoDenegadoError extends DomainError {
  constructor(message = 'No tienes permiso para realizar esta acción') {
    super(message);
    this.name = 'AccesoDenegadoError';
  }
}
