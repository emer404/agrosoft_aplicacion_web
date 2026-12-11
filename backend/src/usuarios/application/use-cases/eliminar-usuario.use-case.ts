import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { USUARIO_REPOSITORY } from '../../domain/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../domain/ports/usuario-repository.port';

@Injectable()
export class EliminarUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepositoryPort,
  ) {}

  /**
   * Borrado lógico (borra `deleted_at`, conserva el histórico).
   * `solicitanteId` es quien ejecuta la acción: nadie puede eliminarse a sí
   * mismo, porque se quitaría el acceso y dejaría la sesión inconsistente.
   */
  async execute(id: number, solicitanteId: number): Promise<void> {
    if (id === solicitanteId) {
      throw new BadRequestException('No puedes eliminar tu propia cuenta');
    }

    const usuario = await this.usuarioRepository.buscarPorId(id);

    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }

    await this.usuarioRepository.eliminar(id);
  }
}
