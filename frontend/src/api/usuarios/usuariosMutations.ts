import api from '../axiosConfig';

import type {
  ActualizarPerfilDto,
  ActualizarUsuarioDto,
  CrearUsuarioDto,
  PerfilActualizado,
  UsuarioCreado,
  UsuarioListado,
} from './usuariosTypes';

/**
 * Alta de usuario: POST /usuarios (público, también lo usa el registro).
 * El `rolId` solo se aplica cuando la sesión es de un administrador.
 */
export const crearUsuario = async (
  usuario: CrearUsuarioDto,
): Promise<UsuarioCreado> => {
  const response = await api.post('/usuarios', usuario);
  return response.data;
};

/**
 * PATCH /usuarios/perfil — el usuario autenticado edita sus propios datos.
 * El backend toma el id del JWT, no del cuerpo ni de la URL.
 */
export const actualizarPerfil = async (
  cambios: ActualizarPerfilDto,
): Promise<PerfilActualizado> => {
  const response = await api.patch<PerfilActualizado>(
    '/usuarios/perfil',
    cambios,
  );
  return response.data;
};

/** PATCH /usuarios/:id — edición real (solo administradores). */
export const actualizarUsuario = async (
  id: number,
  cambios: ActualizarUsuarioDto,
): Promise<UsuarioListado> => {
  const response = await api.patch<UsuarioListado>(`/usuarios/${id}`, cambios);
  return response.data;
};

/** DELETE /usuarios/:id — borrado lógico (solo administradores). */
export const eliminarUsuario = async (id: number): Promise<void> => {
  await api.delete(`/usuarios/${id}`);
};
