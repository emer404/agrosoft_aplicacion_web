import { Lote } from '../entities/lote.entity';

export const LOTE_REPOSITORY = Symbol('LOTE_REPOSITORY');

export interface LoteRepositoryPort {
  crear(lote: Lote): Promise<Lote>;
  obtenerTodos(): Promise<Lote[]>;
  obtenerPorId(id: number): Promise<Lote | null>;
  actualizar(lote: Lote): Promise<Lote>;
  eliminar(id: number): Promise<void>;
}
