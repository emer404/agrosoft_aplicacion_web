import { Inject, Injectable } from '@nestjs/common';

import { USUARIO_REPOSITORY } from '../../domain/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../domain/ports/usuario-repository.port';
import { aUsuarioPublico } from '../usuario-publico';
import type { UsuarioPublico } from '../usuario-publico';

@Injectable()
export class ListarUsuariosUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepositoryPort,
  ) {}

  /** Usuarios no eliminados (el repositorio excluye los soft-deleted). */
  async execute(): Promise<UsuarioPublico[]> {
    const usuarios = await this.usuarioRepository.listar();

    return usuarios.map(aUsuarioPublico);
  }
}
