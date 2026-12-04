export interface LoginRequest {
  correo: string;
  password: string;
  recordarme?: boolean;
}

export interface UsuarioSesion {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rolId: number;
  avatarUrl: string | null;
}

export interface LoginResponse {
  usuario: UsuarioSesion;
}
