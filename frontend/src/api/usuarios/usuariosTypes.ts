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

/** Fila que pinta la pantalla de Usuarios. */
export interface FilaUsuario {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rolId: number;
  estado: 'ACTIVO' | 'INACTIVO';
  ultimoAcceso: string | null;
}
