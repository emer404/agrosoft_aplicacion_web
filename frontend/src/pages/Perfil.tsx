import { useState } from 'react';
import { KeyRound, LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react';
import AppShell from '../components/AppShell';
import { cerrarSesion, obtenerUsuario } from '../api/login/sesion';
import { nombreRol } from '../api/usuarios/usuariosTypes';
import { mostrarToast } from '../components/toastStore';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormPerfil {
  nombre: string;
  apellido: string;
  correo: string;
}

type ErroresPerfil = Partial<Record<keyof FormPerfil, string>>;

/**
 * Pantalla de Perfil: datos de la cuenta y acciones de sesión.
 *
 * El perfil se lee de la sesión guardada por el módulo de login (el JWT vive
 * en una cookie HttpOnly). El backend todavía no expone GET/PATCH /usuarios,
 * por eso los cambios se mantienen solo en esta pantalla; para cambiar la
 * contraseña se reutiliza el flujo de recuperación, que sí tiene endpoint.
 */
export default function Perfil() {
  const usuario = obtenerUsuario();

  const [form, setForm] = useState<FormPerfil>({
    nombre: usuario?.nombre ?? '',
    apellido: usuario?.apellido ?? '',
    correo: usuario?.correo ?? '',
  });
  const [errores, setErrores] = useState<ErroresPerfil>({});

  const set = (campo: keyof FormPerfil, valor: string) =>
    setForm((prev) => ({ ...prev, [campo]: valor }));

  const iniciales =
    `${form.nombre.charAt(0)}${form.apellido.charAt(0)}`.toUpperCase() || '?';

  const guardar = (evento: React.FormEvent) => {
    evento.preventDefault();

    const nuevos: ErroresPerfil = {};
    if (!form.nombre.trim()) nuevos.nombre = 'El nombre es obligatorio.';
    if (!form.apellido.trim()) nuevos.apellido = 'El apellido es obligatorio.';
    if (!CORREO_VALIDO.test(form.correo.trim()))
      nuevos.correo = 'Ingresa un correo electrónico válido.';

    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    mostrarToast('Datos actualizados en esta pantalla');
  };

  const salir = async () => {
    await cerrarSesion();
    window.location.hash = 'login';
  };

  return (
    <AppShell placeholder="Buscar en AgroSoft...">
      <div className="page-header animate-fadeIn">
        <div>
          <div className="page-header-eyebrow">
            <UserRound className="w-[18px] h-[18px]" strokeWidth={2} />
            Mi perfil
          </div>
          <p className="page-header-sub">
            Datos de tu cuenta y seguridad de acceso
          </p>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            window.location.hash = 'usuarios';
          }}
        >
          Administrar usuarios
        </button>
      </div>

      {!usuario && (
        <div className="alerta-banner animate-fadeIn mb-5">
          <ShieldCheck className="w-5 h-5 text-amber-600 mt-px shrink-0" strokeWidth={2} />
          <div>
            <p className="alerta-banner-title">Sesión no iniciada</p>
            <p className="alerta-banner-body">
              No hay un perfil guardado en este navegador. Vuelve a iniciar sesión
              para ver tus datos.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
        {/* Datos de la cuenta */}
        <section className="xl:col-span-2 bg-white rounded-xl border border-[#e8ecef] shadow-[0_1px_4px_rgba(0,0,0,0.06)] animate-slideUp">
          <header className="flex items-center gap-4 px-5 py-4 border-b border-[#e8ecef]">
            <span className="w-12 h-12 rounded-[10px] bg-[#22c55e] text-white text-[15px] font-bold flex items-center justify-center shrink-0">
              {iniciales}
            </span>
            <div className="min-w-0">
              <h2 className="text-[14px] font-bold text-[#1a1f2e] truncate">
                {form.nombre || 'Sin nombre'} {form.apellido}
              </h2>
              <p className="text-[12px] text-[#94a3b8] mt-0.5 truncate">
                {form.correo || 'Sin correo registrado'}
              </p>
            </div>
          </header>

          <form onSubmit={guardar} noValidate>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="p-nombre">
                    Nombre
                  </label>
                  <input
                    id="p-nombre"
                    className={`form-input${errores.nombre ? ' form-input-error' : ''}`}
                    type="text"
                    value={form.nombre}
                    onChange={(e) => set('nombre', e.target.value)}
                  />
                  {errores.nombre && <p className="form-error">{errores.nombre}</p>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="p-apellido">
                    Apellido
                  </label>
                  <input
                    id="p-apellido"
                    className={`form-input${errores.apellido ? ' form-input-error' : ''}`}
                    type="text"
                    value={form.apellido}
                    onChange={(e) => set('apellido', e.target.value)}
                  />
                  {errores.apellido && (
                    <p className="form-error">{errores.apellido}</p>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="p-correo">
                  Correo electrónico
                </label>
                <input
                  id="p-correo"
                  className={`form-input${errores.correo ? ' form-input-error' : ''}`}
                  type="email"
                  value={form.correo}
                  onChange={(e) => set('correo', e.target.value)}
                />
                {errores.correo && <p className="form-error">{errores.correo}</p>}
                <p className="form-hint">
                  El backend aún no expone PATCH /usuarios: los cambios quedan
                  solo en esta pantalla.
                </p>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  window.location.hash = 'recuperar-contrasena';
                }}
              >
                <KeyRound className="w-4 h-4" strokeWidth={2} />
                Cambiar contraseña
              </button>
              <button type="submit" className="btn-primary">
                Guardar cambios
              </button>
            </div>
          </form>
        </section>

        {/* Resumen de sesión */}
        <div className="space-y-5">
          <section className="bg-white rounded-xl border border-[#e8ecef] shadow-[0_1px_4px_rgba(0,0,0,0.06)] animate-slideUp">
            <header className="px-5 py-4 border-b border-[#e8ecef]">
              <h2 className="text-[14px] font-bold text-[#1a1f2e]">Cuenta</h2>
              <p className="text-[12px] text-[#94a3b8] mt-0.5">
                Rol y estado de la sesión actual
              </p>
            </header>

            <ul className="divide-y divide-[#f1f5f9]">
              <li className="flex items-center justify-between gap-3 px-5 py-3.5">
                <span className="inline-flex items-center gap-2 text-[13px] text-[#64748b]">
                  <ShieldCheck className="w-4 h-4" strokeWidth={2} />
                  Rol
                </span>
                <span className="badge-cat">
                  {usuario ? nombreRol(usuario.rolId) : 'Sin sesión'}
                </span>
              </li>

              <li className="flex items-center justify-between gap-3 px-5 py-3.5">
                <span className="inline-flex items-center gap-2 text-[13px] text-[#64748b]">
                  <Mail className="w-4 h-4" strokeWidth={2} />
                  Correo
                </span>
                <span className="text-[12.5px] font-semibold text-[#374151] truncate">
                  {usuario?.correo ?? '—'}
                </span>
              </li>

              <li className="flex items-center justify-between gap-3 px-5 py-3.5">
                <span className="inline-flex items-center gap-2 text-[13px] text-[#64748b]">
                  <UserRound className="w-4 h-4" strokeWidth={2} />
                  Identificador
                </span>
                <span className="text-[12.5px] font-semibold text-[#374151]">
                  {usuario ? `#${usuario.id}` : '—'}
                </span>
              </li>
            </ul>

            <div className="px-5 py-4 border-t border-[#e8ecef]">
              <button type="button" className="btn-secondary w-full" onClick={salir}>
                <LogOut className="w-4 h-4" strokeWidth={2} />
                Cerrar sesión
              </button>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
