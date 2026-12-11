import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { hash } from 'bcryptjs';

import { ROL_REPOSITORY } from '../../../roles/domain/ports/rol-repository.port';
import type { RolRepository } from '../../../roles/domain/ports/rol-repository.port';
import { Usuario } from '../../domain/entities/usuario';
import { USUARIO_REPOSITORY } from '../../domain/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../domain/ports/usuario-repository.port';

export interface CrearUsuarioInput {
  nombre: string;
  apellido: string;
  correo: string;
  password: string;
  rolId?: number;
  /**
   * Rol del usuario que hace la petición, resuelto por OptionalAuthGuard.
   * Undefined cuando el alta viene del registro público (sin sesión).
   */
  solicitanteRolId?: number;
  identificacion?: string;
  idFicha?: string;
  programaFormacionId?: number;
  telefono?: string;
}

export interface CrearUsuarioOutput {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rolId: number;
}

/** Rol por defecto para las cuentas creadas desde el formulario público. */
const ROL_POR_DEFECTO = Number(process.env.DEFAULT_ROL_ID ?? 2);

/** Nombre del rol con permiso para asignar roles (backend/db/seed.sql). */
const ROL_ADMINISTRADOR = 'ADMIN';

@Injectable()
export class CrearUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepositoryPort,
    @Inject(ROL_REPOSITORY)
    private readonly rolRepository: RolRepository,
  ) {}

  async execute(input: CrearUsuarioInput): Promise<CrearUsuarioOutput> {
    const correo = input.correo.trim().toLowerCase();
    const rolId = await this.resolverRol(input.rolId, input.solicitanteRolId);

    // Incluye cuentas eliminadas: su correo sigue ocupando el índice único.
    const existente = await this.usuarioRepository.buscarPorCorreo(correo, true);

    if (existente) {
      throw new ConflictException(
        'Ya existe una cuenta registrada con ese correo electrónico',
      );
    }

    const passwordHash = await hash(input.password, 10);

    const usuario = new Usuario({
      id: 0,
      nombre: input.nombre.trim(),
      apellido: input.apellido.trim(),
      // Datos de perfil opcionales: la tabla exige valores no nulos.
      identificacion: input.identificacion?.trim() || 'PENDIENTE',
      idFicha: input.idFicha?.trim() || 'PENDIENTE',
      programaFormacionId: input.programaFormacionId ?? 0,
      telefono: input.telefono?.trim() || '-',
      correo,
      passwordHash,
      emailVerifiedAt: null,
      estado: 'ACTIVO',
      lastLoginAt: null,
      avatarUrl: null,
      rolId,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    });

    const guardado = await this.usuarioRepository.guardar(usuario);

    return {
      id: guardado.props.id,
      nombre: guardado.props.nombre,
      apellido: guardado.props.apellido,
      correo: guardado.props.correo,
      rolId: guardado.props.rolId,
    };
  }

  /**
   * POST /usuarios es público: si el rol se aceptara sin más, cualquiera
   * podría crearse una cuenta ADMIN enviando `rolId: 1`. Por eso solo se
   * respeta el rol solicitado cuando quien registra es un administrador;
   * el resto de altas reciben el rol por defecto.
   */
  private async resolverRol(
    rolSolicitado: number | undefined,
    solicitanteRolId: number | undefined,
  ): Promise<number> {
    if (rolSolicitado === undefined || rolSolicitado === null) {
      return ROL_POR_DEFECTO;
    }

    const solicitante = solicitanteRolId
      ? await this.rolRepository.findById(solicitanteRolId)
      : null;

    const esAdministrador =
      solicitante?.nombre.trim().toUpperCase() === ROL_ADMINISTRADOR &&
      solicitante.estado === 'ACTIVO' &&
      !solicitante.deletedAt;

    if (!esAdministrador) {
      throw new ForbiddenException(
        'Solo un administrador puede asignar el rol de una cuenta nueva',
      );
    }

    const rol = await this.rolRepository.findById(rolSolicitado);

    if (!rol || rol.estado !== 'ACTIVO' || rol.deletedAt) {
      throw new BadRequestException(
        'El rol seleccionado no existe o no está activo',
      );
    }

    return rol.id ?? rolSolicitado;
  }
}
