import type { Usuario } from '../domain/entities/usuario';

/**
 * Datos de un usuario que sí pueden salir por HTTP.
 * Nunca incluye `passwordHash` ni campos internos de auditoría.
 */
export interface UsuarioPublico {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rolId: number;
  estado: string;
  /** null = todavía no confirmó su correo y por eso no puede iniciar sesión. */
  emailVerifiedAt: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
}

export const aUsuarioPublico = (usuario: Usuario): UsuarioPublico => ({
  id: usuario.props.id,
  nombre: usuario.props.nombre,
  apellido: usuario.props.apellido,
  correo: usuario.props.correo,
  rolId: usuario.props.rolId,
  estado: usuario.props.estado,
  emailVerifiedAt: usuario.props.emailVerifiedAt,
  lastLoginAt: usuario.props.lastLoginAt,
  createdAt: usuario.props.createdAt,
});
