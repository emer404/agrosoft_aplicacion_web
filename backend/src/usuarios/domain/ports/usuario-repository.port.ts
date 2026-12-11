import { Usuario } from '../entities/usuario';

export const USUARIO_REPOSITORY = Symbol('USUARIO_REPOSITORY');

export interface UsuarioRepositoryPort {
  guardar(usuario: Usuario): Promise<Usuario>;

  buscarPorId(id: number): Promise<Usuario | null>;

  /**
   * `incluirEliminados` permite detectar correos de cuentas con soft-delete:
   * el índice único de la tabla sigue ocupado aunque el usuario esté eliminado.
   */
  buscarPorCorreo(
    correo: string,
    incluirEliminados?: boolean,
  ): Promise<Usuario | null>;

  buscarPorIdentificacion(identificacion: string): Promise<Usuario | null>;

  listar(): Promise<Usuario[]>;

  eliminar(id: number): Promise<void>;
}
