import api from '../axiosConfig';

import type { UsuarioListado } from './usuariosTypes';

/** GET /usuarios — listado real (solo administradores). */
export const getUsuarios = async (): Promise<UsuarioListado[]> => {
  const response = await api.get<UsuarioListado[]>('/usuarios');
  return response.data;
};
