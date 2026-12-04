import api from '../axiosConfig';

import type { CrearUsuarioDto, UsuarioCreado } from './usuariosTypes';

/**
 * Alta de usuario: POST /usuarios (público, también lo usa el registro).
 *
 * El backend todavía no expone listado (GET /usuarios) ni edición
 * (PATCH /usuarios/:id), por eso esta es la única operación de escritura.
 */
export const crearUsuario = async (usuario: CrearUsuarioDto): Promise<UsuarioCreado> => {
  const response = await api.post('/usuarios', usuario);
  return response.data;
};
