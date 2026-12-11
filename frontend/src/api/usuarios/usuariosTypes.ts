/** Roles sembrados en backend/db/seed.sql */
export const ROL_POR_ID: Record<number, string> = {
  1: 'Administrador',
  2: 'Usuario estándar',
  3: 'Operador de campo',
};

export const nombreRol = (rolId: number) => ROL_POR_ID[rolId] ?? 'Usuario';

export interface CrearUsuarioDto {
  nombre: string;
  apellido: string;
  correo: string;
  password: string;
  /** Solo lo respeta el backend si la sesión es de un administrador. */
  rolId?: number;
  telefono?: string;
}

/** Lo que devuelve POST /usuarios (no incluye el hash de la contraseña). */
export interface UsuarioCreado {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rolId: number;
  estado: string;
  telefono?: string | null;
}

/** Lo que devuelve GET /usuarios (una fila del listado). */
export interface UsuarioListado {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rolId: number;
  estado: 'ACTIVO' | 'INACTIVO';
  /** null = no confirmó su correo, así que no puede iniciar sesión. */
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

/** Cuerpo de PATCH /usuarios/perfil: los datos que uno edita de su cuenta. */
export interface ActualizarPerfilDto {
  nombre?: string;
  apellido?: string;
  correo?: string;
}

/** Lo que devuelve PATCH /usuarios/perfil (el perfil ya guardado). */
export interface PerfilActualizado {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rolId: number;
  estado: string;
  /** null = cambió el correo y falta confirmarlo para volver a entrar. */
  emailVerifiedAt: string | null;
}

/** Cuerpo de PATCH /usuarios/:id (todos los campos son opcionales). */
export interface ActualizarUsuarioDto {
  nombre?: string;
  apellido?: string;
  correo?: string;
  rolId?: number;
  estado?: 'ACTIVO' | 'INACTIVO';
}

/** Estado que se pinta en la tabla: el de la cuenta más la verificación de correo. */
export type EstadoFila = 'ACTIVO' | 'INACTIVO' | 'PENDIENTE';

/** Fila que pinta la pantalla de Usuarios (ya viene del backend). */
export interface FilaUsuario {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rolId: number;
  estado: 'ACTIVO' | 'INACTIVO';
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

/**
 * Las cuentas sin correo confirmado no pueden iniciar sesión, así que se
 * muestran como «Pendiente» y no como «Activo».
 */
export const estadoFila = (fila: FilaUsuario): EstadoFila => {
  if (fila.estado !== 'ACTIVO') return 'INACTIVO';
  return fila.emailVerifiedAt ? 'ACTIVO' : 'PENDIENTE';
};
