import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { ROL_REPOSITORY } from '../../../roles/domain/ports/rol-repository.port';
import type { RolRepository } from '../../../roles/domain/ports/rol-repository.port';
import { Usuario } from '../../domain/entities/usuario';
import { USUARIO_REPOSITORY } from '../../domain/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../domain/ports/usuario-repository.port';
import { aUsuarioPublico } from '../usuario-publico';
import type { UsuarioPublico } from '../usuario-publico';

export interface ActualizarUsuarioInput {
  nombre?: string;
  apellido?: string;
  correo?: string;
  rolId?: number;
  estado?: 'ACTIVO' | 'INACTIVO';
}

@Injectable()
export class ActualizarUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepositoryPort,
    @Inject(ROL_REPOSITORY)
    private readonly rolRepository: RolRepository,
  ) {}

  async execute(
    id: number,
    input: ActualizarUsuarioInput,
  ): Promise<UsuarioPublico> {
    const usuario = await this.usuarioRepository.buscarPorId(id);

    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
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

        if (existente && existente.props.id !== id) {
          throw new ConflictException(
            'Ya existe una cuenta registrada con ese correo electrónico',
          );
        }

        // El correo nuevo no está confirmado: el login exige la verificación,
        // igual que cuando el usuario edita su propio perfil.
        emailVerifiedAt = null;
      }
    }

    let rolId = usuario.props.rolId;

    if (input.rolId !== undefined && input.rolId !== usuario.props.rolId) {
      const rol = await this.rolRepository.findById(input.rolId);

      if (!rol || rol.estado !== 'ACTIVO' || rol.deletedAt) {
        throw new BadRequestException(
          'El rol seleccionado no existe o no está activo',
        );
      }

      rolId = input.rolId;
    }

    const actualizado = await this.usuarioRepository.guardar(
      new Usuario({
        ...usuario.props,
        nombre: input.nombre?.trim() || usuario.props.nombre,
        apellido: input.apellido?.trim() || usuario.props.apellido,
        correo,
        emailVerifiedAt,
        rolId,
        estado: input.estado ?? usuario.props.estado,
        updatedAt: new Date(),
      }),
    );

    return aUsuarioPublico(actualizado);
  }
}
