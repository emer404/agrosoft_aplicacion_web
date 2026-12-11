import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Usuario } from '../../domain/entities/usuario';
import { USUARIO_REPOSITORY } from '../../domain/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../domain/ports/usuario-repository.port';
import { aUsuarioPublico } from '../usuario-publico';
import type { UsuarioPublico } from '../usuario-publico';

export interface ActualizarPerfilInput {
  nombre?: string;
  apellido?: string;
  correo?: string;
}

/**
 * Un usuario edita su propia cuenta.
 *
 * Solo toca nombre, apellido y correo: el rol y el estado siguen siendo
 * exclusivos de un administrador (ActualizarUsuarioUseCase), así que un usuario
 * no puede escalar privilegios por esta vía.
 *
 * Si cambia el correo, se borra `emailVerifiedAt`: el nuevo correo no está
 * confirmado todavía y el login exige la verificación, igual que en un registro.
 */
@Injectable()
export class ActualizarPerfilUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepositoryPort,
  ) {}

  async execute(
    usuarioId: number,
    input: ActualizarPerfilInput,
  ): Promise<UsuarioPublico> {
    const usuario = await this.usuarioRepository.buscarPorId(usuarioId);

    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${usuarioId} no encontrado`);
    }

    let correo = usuario.props.correo;
    let emailVerifiedAt = usuario.props.emailVerifiedAt;

    if (input.correo !== undefined) {
      correo = input.correo.trim().toLowerCase();

      if (correo !== usuario.props.correo) {
        // Incluye cuentas eliminadas: su correo sigue ocupando el índice único.
        const existente = await this.usuarioRepository.buscarPorCorreo(
          correo,
          true,
        );

        if (existente && existente.props.id !== usuarioId) {
          throw new ConflictException(
            'Ya existe una cuenta registrada con ese correo electrónico',
          );
        }

        emailVerifiedAt = null;
      }
    }

    const actualizado = await this.usuarioRepository.guardar(
      new Usuario({
        ...usuario.props,
        nombre: input.nombre?.trim() || usuario.props.nombre,
        apellido: input.apellido?.trim() || usuario.props.apellido,
        correo,
        emailVerifiedAt,
        updatedAt: new Date(),
      }),
    );

    return aUsuarioPublico(actualizado);
  }
}
