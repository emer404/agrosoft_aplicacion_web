import { Sublote } from '../entities/sublote.entity';

export const SUBLOTE_REPOSITORY = Symbol('SUBLOTE_REPOSITORY');

export interface SubloteRepositoryPort {
  crear(sublote: Sublote): Promise<Sublote>;
  obtenerTodos(): Promise<Sublote[]>;
  obtenerPorId(id: number): Promise<Sublote | null>;
  actualizar(sublote: Sublote): Promise<Sublote>;
  eliminar(id: number): Promise<void>;
}
