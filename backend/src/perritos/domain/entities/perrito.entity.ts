import {
  ConflictoError,
  ReglaNegocioError,
} from '../../../shared/domain/errors/domain.error';

export const SEXOS_PERRITO = ['Macho', 'Hembra'] as const;
export type SexoPerrito = (typeof SEXOS_PERRITO)[number];

export const ESTADOS_PERRITO = ['Disponible', 'Reservado', 'Vendido'] as const;
export type EstadoPerrito = (typeof ESTADOS_PERRITO)[number];

/** Estados que se pueden asignar a mano: "Vendido" solo lo pone una venta. */
export const ESTADOS_PERRITO_EDITABLES = ['Disponible', 'Reservado'] as const;

/** Edad mínima para entregar un cachorro: 8 semanas. */
export const EDAD_MINIMA_VENTA_DIAS = 56;

const MS_DIA = 24 * 60 * 60 * 1000;

/** Fecha de hoy (YYYY-MM-DD) en la hora de Colombia. */
export const hoyColombia = (ahora = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(
    ahora,
  );

/** Días completos entre dos fechas YYYY-MM-DD. */
const diasEntre = (desde: string, hasta: string): number =>
  Math.floor(
    (Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) /
      MS_DIA,
  );

export class Perrito {
  id?: number;
  nombre!: string;
  raza!: string;
  sexo!: SexoPerrito;
  /** Fecha de nacimiento (YYYY-MM-DD). */
  fechaNacimiento!: string;
  color?: string | null;
  pesoKg?: number | null;
  vacunado?: boolean;
  desparasitado?: boolean;
  microchip?: string | null;
  precio!: number;
  estado!: EstadoPerrito;
  descripcion?: string | null;
  creadoEn?: Date;
  actualizadoEn?: Date;

  constructor(data: Partial<Perrito>) {
    Object.assign(this, data);
  }

  /** Edad en días a la fecha dada (por defecto, hoy en Colombia). */
  edadDias(hoy = hoyColombia()): number {
    return diasEntre(this.fechaNacimiento, hoy);
  }

  /** Datos de la respuesta HTTP: incluye la edad calculada. */
  toJSON() {
    const dias = this.edadDias();
    return {
      id: this.id,
      nombre: this.nombre,
      raza: this.raza,
      sexo: this.sexo,
      fechaNacimiento: this.fechaNacimiento,
      edadSemanas: Math.floor(dias / 7),
      edadMeses: Math.floor(dias / 30.44),
      color: this.color ?? null,
      pesoKg: this.pesoKg ?? null,
      vacunado: this.vacunado ?? false,
      desparasitado: this.desparasitado ?? false,
      microchip: this.microchip ?? null,
      precio: this.precio,
      estado: this.estado,
      descripcion: this.descripcion ?? null,
      creadoEn: this.creadoEn,
      actualizadoEn: this.actualizadoEn,
    };
  }

  /** La fecha de nacimiento no puede estar en el futuro. */
  static validarFechaNacimiento(fecha: string, hoy = hoyColombia()): void {
    if (diasEntre(fecha, hoy) < 0) {
      throw new ReglaNegocioError(
        'La fecha de nacimiento no puede ser posterior a hoy',
      );
    }
  }

  /** Reglas para editar un perrito ya registrado. */
  validarCambioEstado(nuevoEstado?: string): void {
    if (nuevoEstado === undefined || nuevoEstado === this.estado) return;
    if (this.estado === 'Vendido') {
      throw new ConflictoError(
        'El perrito ya fue vendido: para cambiar su estado anula la venta',
      );
    }
  }

  /** Reglas para venderlo. */
  validarParaVenta(hoy = hoyColombia()): void {
    if (this.estado === 'Vendido') {
      throw new ConflictoError(`El perrito ${this.id} ya fue vendido`);
    }
    if (this.edadDias(hoy) < EDAD_MINIMA_VENTA_DIAS) {
      throw new ReglaNegocioError(
        'Un cachorro no puede venderse antes de las 8 semanas de edad',
      );
    }
  }

  /** Reglas para eliminarlo: los vendidos se conservan por el historial. */
  validarEliminacion(): void {
    if (this.estado === 'Vendido') {
      throw new ConflictoError(
        'No se puede eliminar un perrito vendido: conserva el historial de la venta',
      );
    }
  }
}
