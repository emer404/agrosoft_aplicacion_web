import {
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { JwtSignOptions } from '@nestjs/jwt';
import { compare } from 'bcryptjs';

import { Usuario } from '../../../usuarios/domain/entities/usuario';
import { USUARIO_REPOSITORY } from '../../../usuarios/domain/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../../usuarios/domain/ports/usuario-repository.port';

export interface LoginInput {
  correo: string;
  password: string;
  recordarme?: boolean;
}

export interface LoginOutput {
  accessToken: string;
  usuario: {
    id: number;
    nombre: string;
    apellido: string;
    correo: string;
    rolId: number;
    avatarUrl: string | null;
  };
}

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepository: UsuarioRepositoryPort,
    private readonly jwtService: JwtService,
  ) {}

  async execute({
    correo,
    password,
    recordarme = false,
  }: LoginInput): Promise<LoginOutput> {
    const usuario = await this.usuarioRepository.buscarPorCorreo(
      correo.trim().toLowerCase(),
    );

    if (!usuario) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    const passwordValida = await compare(password, usuario.props.passwordHash);

    if (!passwordValida) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    if (usuario.props.estado?.toUpperCase() !== 'ACTIVO') {
      throw new ForbiddenException('La cuenta se encuentra inactiva');
    }

    if (!usuario.props.emailVerifiedAt) {
      throw new ForbiddenException(
        'Debes confirmar tu correo electrónico antes de iniciar sesión',
      );
    }

    await this.usuarioRepository.guardar(
      new Usuario({ ...usuario.props, lastLoginAt: new Date() }),
    );

    // «Recordarme» alarga la vida del token (y de la cookie, que se ajusta a
    // él en el controlador) para evitar tener que iniciar sesión cada día.
    const expiresIn = recordarme
      ? (process.env.JWT_REMEMBER_EXPIRES_IN ?? '30d')
      : (process.env.JWT_EXPIRES_IN ?? '8h');

    const accessToken = await this.jwtService.signAsync(
      {
        sub: usuario.props.id,
        correo: usuario.props.correo,
        rolId: usuario.props.rolId,
      },
      { expiresIn } as JwtSignOptions,
    );

    return {
      accessToken,
      usuario: {
        id: usuario.props.id,
        nombre: usuario.props.nombre,
        apellido: usuario.props.apellido,
        correo: usuario.props.correo,
        rolId: usuario.props.rolId,
        avatarUrl: usuario.props.avatarUrl,
      },
    };
  }
}
