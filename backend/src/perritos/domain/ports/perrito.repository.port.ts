import type {
  EstadoPerrito,
  Perrito,
  SexoPerrito,
} from '../entities/perrito.entity';

export const PERRITO_REPOSITORY = Symbol('PERRITO_REPOSITORY');

export interface FiltrosPerritos {
  estado?: EstadoPerrito;
  sexo?: SexoPerrito;
  /** Coincidencia parcial, sin distinguir mayúsculas. */
  raza?: string;
}

export interface PerritoRepositoryPort {
  crear(perrito: Perrito): Promise<Perrito>;
  listar(filtros: FiltrosPerritos): Promise<Perrito[]>;
  obtenerPorId(id: number): Promise<Perrito | null>;
  /** Guarda solo los campos definidos en `cambios`. */
  actualizar(id: number, cambios: Partial<Perrito>): Promise<Perrito>;
  eliminar(id: number): Promise<void>;
}
