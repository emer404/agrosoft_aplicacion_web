import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { obtenerUsuario } from '../api/login/sesion';
import {
  actualizarUsuario,
  crearUsuario,
  eliminarUsuario,
} from '../api/usuarios/usuariosMutations';
import { getUsuarios } from '../api/usuarios/usuariosQueries';
import {
  estadoFila,
  nombreRol,
  ROL_POR_ID,
} from '../api/usuarios/usuariosTypes';
import type {
  ActualizarUsuarioDto,
  EstadoFila,
  FilaUsuario,
} from '../api/usuarios/usuariosTypes';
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

/** Código HTTP de un error de Axios (0 si no es una respuesta del backend). */
const estadoDeError = (error: unknown): number =>
  (error as { response?: { status?: number } })?.response?.status ?? 0;

/** Error de carga del listado, con un mensaje entendible para el 403. */
const mensajeDeCarga = (error: unknown): string =>
  estadoDeError(error) === 403
    ? 'Solo un administrador puede ver el listado de usuarios.'
    : mensajeDeError(error) || 'No se pudo cargar el listado de usuarios.';

const iniciales = (nombre: string, apellido: string) =>
  `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase() || '?';

const formatearFecha = (iso: string | null): string => {
  if (!iso) return '—';
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return '—';
  return fecha.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const ETIQUETA_ESTADO: Record<EstadoFila, string> = {
  ACTIVO: 'Activo',
  INACTIVO: 'Inactivo',
  PENDIENTE: 'Pendiente',
};

const CLASE_ESTADO: Record<EstadoFila, string> = {
  ACTIVO: 'badge-disponible',
  INACTIVO: 'badge-agotado',
  PENDIENTE: 'badge-bajo',
};

/* ── Modal de alta / edición ──────────────────────────────── */
interface FormUsuario {
  nombre: string;
  apellido: string;
  correo: string;
  password: string;
  rolId: number;
  estado: 'ACTIVO' | 'INACTIVO';
}

/** Roles asignables, en el orden con el que se sembraron en la BD. */
const ROLES_ASIGNABLES = Object.entries(ROL_POR_ID).map(([id, nombre]) => ({
  id: Number(id),
  nombre,
}));

const ROL_POR_DEFECTO = 2;

type ErroresUsuario = Partial<Record<keyof FormUsuario, string>>;

interface ModalUsuarioProps {
  filaEditar: FilaUsuario | null;
  onGuardado: () => void;
  onCerrar: () => void;
}

function ModalUsuario({ filaEditar, onGuardado, onCerrar }: ModalUsuarioProps) {
  const esEdicion = filaEditar !== null;

  const [form, setForm] = useState<FormUsuario>({
    nombre: filaEditar?.nombre ?? '',
    apellido: filaEditar?.apellido ?? '',
    correo: filaEditar?.correo ?? '',
    password: '',
    rolId: filaEditar?.rolId ?? ROL_POR_DEFECTO,
    estado: filaEditar?.estado ?? 'ACTIVO',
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

    setGuardando(true);
    try {
      if (esEdicion && filaEditar) {
        const cambios: ActualizarUsuarioDto = {
          nombre: form.nombre.trim(),
          apellido: form.apellido.trim(),
          correo: form.correo.trim(),
          rolId: form.rolId,
          estado: form.estado,
        };

        await actualizarUsuario(filaEditar.id, cambios);
        mostrarToast('Usuario actualizado');
      } else {
        await crearUsuario({
          nombre: form.nombre.trim(),
          apellido: form.apellido.trim(),
          correo: form.correo.trim(),
          password: form.password,
          rolId: form.rolId,
        });
        mostrarToast(
          `Usuario ${form.nombre.trim()} ${form.apellido.trim()} creado`,
        );
      }

      onGuardado();
      onCerrar();
    } catch (error) {
      // 403: el backend solo admite el rol elegido si la sesión es de un
      // administrador, así que el aviso corresponde al campo Rol.
      const campo: keyof FormUsuario =
        estadoDeError(error) === 403 ? 'rolId' : 'correo';
      setErrores({
        [campo]: mensajeDeError(error) || 'No se pudo guardar el usuario.',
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

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="u-rol">
                  Rol
                </label>
                <select
                  id="u-rol"
                  className="form-input"
                  value={form.rolId}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      rolId: Number(e.target.value),
                    }))
                  }
                >
                  {ROLES_ASIGNABLES.map((rol) => (
                    <option key={rol.id} value={rol.id}>
                      {rol.nombre}
                    </option>
                  ))}
                </select>
                {errores.rolId && (
                  <p className="form-error">{errores.rolId}</p>
                )}
              </div>

              {esEdicion && (
                <div className="form-group">
                  <label className="form-label" htmlFor="u-estado">
                    Estado
                  </label>
                  <select
                    id="u-estado"
                    className="form-input"
                    value={form.estado}
                    onChange={(e) =>
                      set('estado', e.target.value as 'ACTIVO' | 'INACTIVO')
                    }
                  >
                    <option value="ACTIVO">Activo</option>
                    <option value="INACTIVO">Inactivo</option>
                  </select>
                </div>
              )}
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
                  Mínimo 8 caracteres. La cuenta queda «Pendiente» hasta que se
                  confirme el correo.
                </p>
              </div>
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

  const [filas, setFilas] = useState<FilaUsuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'todos' | EstadoFila>(
    'todos',
  );
  const [modalAbierto, setModalAbierto] = useState(false);
  const [filaEditando, setFilaEditando] = useState<FilaUsuario | null>(null);
  // Cambiar la versión vuelve a pedir el listado al backend.
  const [version, setVersion] = useState(0);

  /** GET /usuarios: la tabla siempre refleja la BD. */
  useEffect(() => {
    let vigente = true;

    const traer = async () => {
      try {
        const datos = await getUsuarios();
        if (!vigente) return;
        setFilas(datos);
        setErrorCarga('');
      } catch (error) {
        if (!vigente) return;
        setErrorCarga(mensajeDeCarga(error));
      } finally {
        if (vigente) setCargando(false);
      }
    };

    void traer();

    return () => {
      vigente = false;
    };
  }, [version]);

  /** Recarga manual (botón Actualizar y después de crear/editar/eliminar). */
  const recargar = () => {
    setCargando(true);
    setVersion((v) => v + 1);
  };

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return filas.filter((fila) => {
      const coincideTexto =
        !texto ||
        `${fila.nombre} ${fila.apellido}`.toLowerCase().includes(texto) ||
        fila.correo.toLowerCase().includes(texto);
      const coincideEstado =
        filtroEstado === 'todos' || estadoFila(fila) === filtroEstado;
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

  const eliminar = async (fila: FilaUsuario) => {
    if (
      !window.confirm(
        `¿Eliminar la cuenta de ${fila.nombre} ${fila.apellido}? Dejará de aparecer en el listado y no podrá iniciar sesión.`,
      )
    ) {
      return;
    }

    try {
      await eliminarUsuario(fila.id);
      mostrarToast('Usuario eliminado');
      recargar();
    } catch (error) {
      mostrarToast(
        mensajeDeError(error) || 'No se pudo eliminar el usuario',
      );
    }
  };

  return (
    <AppShell
      placeholder="Buscar usuario o correo..."
      busqueda={busqueda}
      onBuscar={setBusqueda}
    >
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={recargar}
            disabled={cargando}
            title="Recargar listado"
          >
            <RefreshCw
              className={`w-4 h-4${cargando ? ' animate-spin' : ''}`}
              strokeWidth={2.2}
            />
            Actualizar
          </button>
          <button type="button" className="btn-primary" onClick={abrirNuevo}>
            <Plus className="w-4 h-4" strokeWidth={2.4} />
            Nuevo usuario
          </button>
        </div>
      </div>

      {errorCarga && (
        <div className="alerta-banner animate-fadeIn mb-4">
          <AlertCircle
            className="w-5 h-5 text-red-600 mt-px shrink-0"
            strokeWidth={2}
          />
          <div>
            <p className="alerta-banner-title">No se pudo cargar el listado</p>
            <p className="alerta-banner-body">{errorCarga}</p>
          </div>
        </div>
      )}

      <div className="tabla-card animate-slideUp">
        <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] py-3 border-b border-[#e8ecef]">
          <div className="flex items-center gap-3">
            <span className="text-[12.5px] text-[#94a3b8]">
              {cargando
                ? 'Cargando usuarios…'
                : `${visibles.length} de ${filas.length} usuarios`}
            </span>
            <select
              value={filtroEstado}
              onChange={(e) =>
                setFiltroEstado(e.target.value as 'todos' | EstadoFila)
              }
              aria-label="Filtrar por estado"
              className="h-[36px] px-3 rounded-lg border border-[#e2e8f0] bg-white text-[13px] text-[#475569] outline-none focus:border-[#00692e]"
            >
              <option value="todos">Todos los estados</option>
              <option value="ACTIVO">Activos</option>
              <option value="INACTIVO">Inactivos</option>
              <option value="PENDIENTE">Pendientes de correo</option>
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
              {visibles.map((fila) => {
                const estado = estadoFila(fila);
                const esMiCuenta = fila.id === usuario?.id;

                return (
                  <tr key={fila.id}>
                    <td>
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-[32px] h-[32px] rounded-[8px] bg-[#00692e] text-white text-[11.5px] font-bold flex items-center justify-center shrink-0">
                          {iniciales(fila.nombre, fila.apellido)}
                        </span>
                        <span className="min-w-0">
                          <span className="block td-nombre truncate">
                            {fila.nombre} {fila.apellido}
                          </span>
                          <span className="block text-[11.5px] text-[#94a3b8]">
                            {esMiCuenta ? 'Tu cuenta' : `#${fila.id}`}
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
                        className={`badge-estado ${CLASE_ESTADO[estado]}`}
                        title={
                          estado === 'PENDIENTE'
                            ? 'Debe confirmar su correo electrónico para iniciar sesión'
                            : undefined
                        }
                      >
                        <span className="badge-dot" />
                        {ETIQUETA_ESTADO[estado]}
                      </span>
                    </td>
                    <td className="td-unit">{formatearFecha(fila.lastLoginAt)}</td>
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
                          className="btn-icon btn-icon-delete disabled:opacity-40 disabled:cursor-not-allowed"
                          onClick={() => void eliminar(fila)}
                          disabled={esMiCuenta}
                          title={
                            esMiCuenta
                              ? 'No puedes eliminar tu propia cuenta'
                              : 'Eliminar usuario'
                          }
                          aria-label={`Eliminar a ${fila.nombre} ${fila.apellido}`}
                        >
                          <Trash2 className="w-[13px] h-[13px]" strokeWidth={2} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {visibles.length === 0 && !cargando && (
            <div className="tabla-empty">
              <p className="tabla-empty-icon">👥</p>
              <p>
                {filas.length === 0
                  ? 'Aún no hay usuarios registrados'
                  : busqueda.trim()
                    ? `Sin resultados para «${busqueda.trim()}»`
                    : 'Ningún usuario coincide con los filtros'}
              </p>
            </div>
          )}
        </div>
      </div>

      {modalAbierto && (
        <ModalUsuario
          key={filaEditando?.id ?? 'nuevo'}
          filaEditar={filaEditando}
          onGuardado={recargar}
          onCerrar={cerrarModal}
        />
      )}
    </AppShell>
  );
}
