import { Cultivo } from '../entities/cultivo.entity';

export const CULTIVO_REPOSITORY = Symbol('CULTIVO_REPOSITORY');

export interface CultivoRepositoryPort {
  crear(cultivo: Cultivo): Promise<Cultivo>;
  obtenerTodos(): Promise<Cultivo[]>;
  obtenerPorId(id: number): Promise<Cultivo | null>;
  actualizar(cultivo: Cultivo): Promise<Cultivo>;
  eliminar(id: number): Promise<void>;
}
