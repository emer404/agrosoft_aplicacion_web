import { useMemo, useState } from 'react';
import { Mail, Pencil, Plus, Search, ShieldCheck, Trash2, Users } from 'lucide-react';
import AppShell from '../components/AppShell';
import { obtenerUsuario } from '../api/login/sesion';
import { crearUsuario } from '../api/usuarios/usuariosMutations';
import { nombreRol } from '../api/usuarios/usuariosTypes';
import type { FilaUsuario } from '../api/usuarios/usuariosTypes';
import { mostrarToast } from '../components/toastStore';

/* ── Utilidades ───────────────────────────────────────────── */
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Mensaje legible de un error de Axios (class-validator devuelve array). */
const mensajeDeError = (error: unknown): string => {
  const respuesta = (
    error as { response?: { data?: { message?: string | string[] } } }
  )?.response;
  const mensaje = respuesta?.data?.message;
  if (Array.isArray(mensaje)) return mensaje[0] ?? '';
  return typeof mensaje === 'string' ? mensaje : '';
};

const iniciales = (nombre: string, apellido: string) =>
  `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase() || '?';

/* ── Modal de alta / edición ──────────────────────────────── */
interface FormUsuario {
  nombre: string;
  apellido: string;
  correo: string;
  password: string;
}

type ErroresUsuario = Partial<Record<keyof FormUsuario, string>>;

interface ModalUsuarioProps {
  filaEditar: FilaUsuario | null;
  onCreado: (fila: FilaUsuario) => void;
  onEditado: (fila: FilaUsuario) => void;
  onCerrar: () => void;
}

function ModalUsuario({
  filaEditar,
  onCreado,
  onEditado,
  onCerrar,
}: ModalUsuarioProps) {
  const esEdicion = filaEditar !== null;

  const [form, setForm] = useState<FormUsuario>({
    nombre: filaEditar?.nombre ?? '',
    apellido: filaEditar?.apellido ?? '',
    correo: filaEditar?.correo ?? '',
    password: '',
  });
  const [errores, setErrores] = useState<ErroresUsuario>({});
  const [guardando, setGuardando] = useState(false);

  const set = (campo: keyof FormUsuario, valor: string) =>
    setForm((prev) => ({ ...prev, [campo]: valor }));

  const validar = (): boolean => {
    const nuevos: ErroresUsuario = {};
    if (!form.nombre.trim()) nuevos.nombre = 'El nombre es obligatorio.';
    if (!form.apellido.trim()) nuevos.apellido = 'El apellido es obligatorio.';
    if (!CORREO_VALIDO.test(form.correo.trim()))
      nuevos.correo = 'Ingresa un correo electrónico válido.';
    if (!esEdicion && form.password.length < 8)
      nuevos.password = 'La contraseña debe tener al menos 8 caracteres.';

    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const enviar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!validar()) return;

    // Edición: el backend aún no expone PATCH /usuarios, se resuelve localmente.
    if (esEdicion && filaEditar) {
      onEditado({
        ...filaEditar,
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        correo: form.correo.trim(),
      });
      return;
    }

    setGuardando(true);
    try {
      const creado = await crearUsuario({
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        correo: form.correo.trim(),
        password: form.password,
      });

      onCreado({
        id: creado?.id ?? Date.now(),
        nombre: creado?.nombre ?? form.nombre.trim(),
        apellido: creado?.apellido ?? form.apellido.trim(),
        correo: creado?.correo ?? form.correo.trim(),
        rolId: creado?.rolId ?? 2,
        estado: 'ACTIVO',
        ultimoAcceso: null,
      });
    } catch (error) {
      setErrores({
        correo: mensajeDeError(error) || 'No se pudo crear el usuario.',
      });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-usuario-title"
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) onCerrar();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="modal-usuario-title" className="modal-title">
            {esEdicion ? 'Editar usuario' : 'Nuevo usuario'}
          </h2>
          <button className="modal-close" onClick={onCerrar} aria-label="Cerrar">
            ✕
          </button>
        </div>

        <form onSubmit={enviar} noValidate>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="u-nombre">
                  Nombre
                </label>
                <input
                  id="u-nombre"
                  className={`form-input${errores.nombre ? ' form-input-error' : ''}`}
                  type="text"
                  value={form.nombre}
                  onChange={(e) => set('nombre', e.target.value)}
                />
                {errores.nombre && <p className="form-error">{errores.nombre}</p>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="u-apellido">
                  Apellido
                </label>
                <input
                  id="u-apellido"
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
              <label className="form-label" htmlFor="u-correo">
                Correo electrónico
              </label>
              <input
                id="u-correo"
                className={`form-input${errores.correo ? ' form-input-error' : ''}`}
                type="email"
                value={form.correo}
                onChange={(e) => set('correo', e.target.value)}
              />
              {errores.correo && <p className="form-error">{errores.correo}</p>}
            </div>

            {!esEdicion && (
              <div className="form-group">
                <label className="form-label" htmlFor="u-password">
                  Contraseña temporal
                </label>
                <input
                  id="u-password"
                  className={`form-input${errores.password ? ' form-input-error' : ''}`}
                  type="password"
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                />
                {errores.password && (
                  <p className="form-error">{errores.password}</p>
                )}
                <p className="form-hint">
                  Mínimo 8 caracteres. El backend asigna el rol del registro
                  público (DEFAULT_ROL_ID).
                </p>
              </div>
            )}

            {esEdicion && (
              <p className="form-hint">
                El backend aún no expone PATCH /usuarios: los cambios se aplican
                solo en esta pantalla.
              </p>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={guardando}>
              {guardando
                ? 'Guardando…'
                : esEdicion
                  ? 'Guardar cambios'
                  : 'Crear usuario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Página ───────────────────────────────────────────────── */
export default function Usuarios() {
  const usuario = obtenerUsuario();

  const [filas, setFilas] = useState<FilaUsuario[]>(() =>
    usuario
      ? [
          {
            id: usuario.id,
            nombre: usuario.nombre,
            apellido: usuario.apellido,
            correo: usuario.correo,
            rolId: usuario.rolId,
            estado: 'ACTIVO',
            ultimoAcceso: null,
          },
        ]
      : [],
  );

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<
    'todos' | 'ACTIVO' | 'INACTIVO'
  >('todos');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [filaEditando, setFilaEditando] = useState<FilaUsuario | null>(null);

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return filas.filter((fila) => {
      const coincideTexto =
        !texto ||
        `${fila.nombre} ${fila.apellido}`.toLowerCase().includes(texto) ||
        fila.correo.toLowerCase().includes(texto);
      const coincideEstado =
        filtroEstado === 'todos' || fila.estado === filtroEstado;
      return coincideTexto && coincideEstado;
    });
  }, [filas, busqueda, filtroEstado]);

  const abrirNuevo = () => {
    setFilaEditando(null);
    setModalAbierto(true);
  };

  const abrirEdicion = (fila: FilaUsuario) => {
    setFilaEditando(fila);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setFilaEditando(null);
  };

  const agregar = (fila: FilaUsuario) => {
    setFilas((prev) => [...prev, fila]);
    mostrarToast(`Usuario ${fila.nombre} ${fila.apellido} creado`);
    cerrarModal();
  };

  const actualizar = (fila: FilaUsuario) => {
    setFilas((prev) => prev.map((f) => (f.id === fila.id ? fila : f)));
    mostrarToast('Cambios aplicados en esta pantalla');
    cerrarModal();
  };

  const eliminar = (fila: FilaUsuario) => {
    if (
      window.confirm(
        `¿Quitar a ${fila.nombre} ${fila.apellido} de la lista de esta pantalla?`,
      )
    ) {
      setFilas((prev) => prev.filter((f) => f.id !== fila.id));
      mostrarToast('Usuario quitado de la lista');
    }
  };

  return (
    <AppShell placeholder="Buscar usuarios por nombre o correo...">
      <div className="page-header animate-fadeIn">
        <div>
          <div className="page-header-eyebrow">
            <Users className="w-[18px] h-[18px]" strokeWidth={2} />
            Usuarios
          </div>
          <p className="page-header-sub">
            Cuentas con acceso al sistema y rol asignado
          </p>
        </div>

        <button type="button" className="btn-primary" onClick={abrirNuevo}>
          <Plus className="w-4 h-4" strokeWidth={2.4} />
          Nuevo usuario
        </button>
      </div>

      <div className="alerta-banner animate-fadeIn mb-4">
        <ShieldCheck
          className="w-5 h-5 text-amber-600 mt-px shrink-0"
          strokeWidth={2}
        />
        <div>
          <p className="alerta-banner-title">Listado parcial</p>
          <p className="alerta-banner-body">
            El backend todavía no expone <strong>GET /usuarios</strong>. Aquí se
            muestra tu cuenta y los usuarios creados desde esta pantalla en la
            sesión actual.
          </p>
        </div>
      </div>

      <div className="tabla-card animate-slideUp">
        <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] py-3 border-b border-[#e8ecef]">
          <div className="relative flex items-center w-full max-w-[320px]">
            <Search
              className="absolute left-3 w-4 h-4 text-[#94a3b8] pointer-events-none"
              strokeWidth={2}
            />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar usuario, correo..."
              aria-label="Buscar usuario"
              className="w-full h-[36px] pl-9 pr-3 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] text-[13px] text-[#1a1f2e] placeholder:text-[#94a3b8] outline-none focus:border-[#00692e] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[12.5px] text-[#94a3b8]">
              {visibles.length} de {filas.length} usuarios
            </span>
            <select
              value={filtroEstado}
              onChange={(e) =>
                setFiltroEstado(e.target.value as 'todos' | 'ACTIVO' | 'INACTIVO')
              }
              aria-label="Filtrar por estado"
              className="h-[36px] px-3 rounded-lg border border-[#e2e8f0] bg-white text-[13px] text-[#475569] outline-none focus:border-[#00692e]"
            >
              <option value="todos">Todos los estados</option>
              <option value="ACTIVO">Activos</option>
              <option value="INACTIVO">Inactivos</option>
            </select>
          </div>
        </div>

        <div className="tabla-overflow">
          <table>
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Último acceso</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((fila) => (
                <tr key={fila.id}>
                  <td>
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-[32px] h-[32px] rounded-[8px] bg-[#22c55e] text-white text-[11.5px] font-bold flex items-center justify-center shrink-0">
                        {iniciales(fila.nombre, fila.apellido)}
                      </span>
                      <span className="min-w-0">
                        <span className="block td-nombre truncate">
                          {fila.nombre} {fila.apellido}
                        </span>
                        <span className="block text-[11.5px] text-[#94a3b8]">
                          {fila.id === usuario?.id ? 'Tu cuenta' : `#${fila.id}`}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className="inline-flex items-center gap-1.5 td-unit">
                      <Mail className="w-3.5 h-3.5" strokeWidth={2} />
                      {fila.correo}
                    </span>
                  </td>
                  <td>
                    <span className="badge-cat">{nombreRol(fila.rolId)}</span>
                  </td>
                  <td>
                    <span
                      className={`badge-estado ${
                        fila.estado === 'ACTIVO'
                          ? 'badge-disponible'
                          : 'badge-agotado'
                      }`}
                    >
                      <span className="badge-dot" />
                      {fila.estado === 'ACTIVO' ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="td-unit">
                    {fila.ultimoAcceso ??
                      (fila.id === usuario?.id ? 'Sesión actual' : '—')}
                  </td>
                  <td>
                    <div className="acciones-group">
                      <button
                        className="btn-icon btn-icon-edit"
                        onClick={() => abrirEdicion(fila)}
                        title="Editar"
                        aria-label={`Editar ${fila.nombre} ${fila.apellido}`}
                      >
                        <Pencil className="w-[13px] h-[13px]" strokeWidth={2} />
                      </button>
                      <button
                        className="btn-icon btn-icon-delete"
                        onClick={() => eliminar(fila)}
                        title="Quitar de la lista"
                        aria-label={`Quitar a ${fila.nombre} ${fila.apellido}`}
                      >
                        <Trash2 className="w-[13px] h-[13px]" strokeWidth={2} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {visibles.length === 0 && (
            <div className="tabla-empty">
              <p className="tabla-empty-icon">👥</p>
              <p>
                {filas.length === 0
                  ? 'Aún no hay usuarios en esta lista'
                  : 'Ningún usuario coincide con la búsqueda'}
              </p>
            </div>
          )}
        </div>
      </div>

      {modalAbierto && (
        <ModalUsuario
          key={filaEditando?.id ?? 'nuevo'}
          filaEditar={filaEditando}
          onCreado={agregar}
          onEditado={actualizar}
          onCerrar={cerrarModal}
        />
      )}
    </AppShell>
  );
}
