import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Filter, Plus, Search } from 'lucide-react';

import AppShell from '../../components/AppShell';
import ConfirmarEliminar from '../../components/agro/ConfirmarEliminar';
import { Boton } from '../../components/agro/Modal';
import { mensajeDeError } from '../../components/agro/utilidades';
import DetalleCultivo from '../../components/cultivos/DetalleCultivo';
import FormularioCultivo from '../../components/cultivos/FormularioCultivo';
import TablaCultivos from '../../components/cultivos/TablaCultivos';
import { mostrarToast } from '../../components/toastStore';
import {
  actualizarCultivo,
  crearCultivo,
  eliminarCultivo,
} from '../../api/cultivos/cultivosMutations';
import { obtenerCultivos } from '../../api/cultivos/cultivosQueries';
import {
  ESTADOS_CULTIVO,
  type CrearCultivoDto,
  type Cultivo,
} from '../../api/cultivos/cultivosTypes';
import { obtenerLotes } from '../../api/lotes/lotesQueries';
import type { Lote } from '../../api/lotes/lotesTypes';
import { obtenerSublotes } from '../../api/sublotes/sublotesQueries';
import type { Sublote } from '../../api/sublotes/sublotesTypes';

/**
 * Cultivos: igual a la pantalla de escritorio (y Figma).
 * Tabla con buscador, filtro por estado, paginación y CRUD.
 */
export default function Cultivos() {
  const [cultivos, setCultivos] = useState<Cultivo[]>([]);
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [sublotes, setSublotes] = useState<Sublote[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [errorAccion, setErrorAccion] = useState('');

  const [texto, setTexto] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState('');
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(5);

  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    cultivo: Cultivo | null;
  }>({ abierto: false, cultivo: null });
  const [detalle, setDetalle] = useState<Cultivo | null>(null);
  const [aEliminar, setAEliminar] = useState<Cultivo | null>(null);
  const [eliminando, setEliminando] = useState(false);

  // Carga de datos: se repite cada vez que cambia "version" (después de guardar o eliminar)
  const [version, setVersion] = useState(0);
  const cargar = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let activo = true;
    Promise.all([obtenerCultivos(), obtenerLotes(), obtenerSublotes()])
      .then(([c, l, s]) => {
        if (!activo) return;
        setCultivos(Array.isArray(c) ? c : []);
        setLotes(Array.isArray(l) ? l : []);
        setSublotes(Array.isArray(s) ? s : []);
        setError('');
      })
      .catch(
        (e) =>
          activo && setError(mensajeDeError(e, 'No se pudieron cargar los cultivos.')),
      )
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [version]);

  const reintentar = () => {
    setCargando(true);
    setError('');
    cargar();
  };

  // Buscador propio + buscador de la barra superior
  const filtrados = useMemo(() => {
    const t = `${texto} ${busqueda}`.trim().toLowerCase();
    return cultivos.filter((c) => {
      const coincide =
        !t ||
        [
          c.nombreCultivo,
          c.tipoCultivo,
          c.variedad,
          c.loteNombre,
          c.responsable,
        ].some((v) => String(v ?? '').toLowerCase().includes(t));
      return coincide && (!estado || c.estado === estado);
    });
  }, [cultivos, texto, busqueda, estado]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = filtrados.slice(
    (paginaActual - 1) * porPagina,
    paginaActual * porPagina,
  );
  const desde =
    filtrados.length === 0 ? 0 : (paginaActual - 1) * porPagina + 1;
  const hasta = Math.min(filtrados.length, paginaActual * porPagina);

  // Nombres para la lista de responsables
  const responsables = useMemo(
    () =>
      [
        ...new Set(
          [
            ...cultivos.map((c) => c.responsable),
            ...lotes.map((l) => l.responsable),
            ...sublotes.map((s) => s.responsable),
          ].filter((r): r is string => Boolean(r)),
        ),
      ].sort(),
    [cultivos, lotes, sublotes],
  );

  const guardar = async (cuerpo: CrearCultivoDto) => {
    const editando = Boolean(formulario.cultivo?.id);
    try {
      if (editando) {
        await actualizarCultivo(formulario.cultivo!.id, cuerpo);
      } else {
        await crearCultivo(cuerpo);
      }
      setFormulario({ abierto: false, cultivo: null });
      setErrorAccion('');
      mostrarToast(editando ? 'Cultivo actualizado' : 'Cultivo registrado');
      cargar();
    } catch (e) {
      setErrorAccion(mensajeDeError(e, 'No se pudo guardar el cultivo.'));
    }
  };

  const confirmarEliminar = async () => {
    if (!aEliminar) return;
    try {
      setEliminando(true);
      await eliminarCultivo(aEliminar.id);
      setAEliminar(null);
      setErrorAccion('');
      mostrarToast('Cultivo eliminado');
      cargar();
    } catch (e) {
      setErrorAccion(mensajeDeError(e, 'No se pudo eliminar el cultivo.'));
    } finally {
      setEliminando(false);
    }
  };

  return (
    <AppShell
      placeholder="Buscar cultivo..."
      busqueda={busqueda}
      onBuscar={setBusqueda}
    >
      {/* Encabezado de la página */}
      <div className="mb-5">
        <h2 className="text-[22px] font-bold text-[#0B291A]">Cultivos</h2>
        <p className="mt-1 text-[12.5px] text-[#4B6B5A]">
          Gestiona las áreas sembradas, variedades, ciclos de cosecha y estado
          productivo
        </p>
      </div>

      {error && (
        <div className="mb-4 flex items-center justify-between rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={reintentar}
            className="font-semibold underline"
          >
            Reintentar
          </button>
        </div>
      )}

      {errorAccion && (
        <div className="mb-4 flex items-center justify-between rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{errorAccion}</span>
          <button
            type="button"
            onClick={() => setErrorAccion('')}
            className="font-semibold underline"
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
        {/* Barra de herramientas */}
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-[300px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]">
              <Search className="h-[15px] w-[15px]" />
            </span>
            <input
              value={texto}
              onChange={(e) => {
                setTexto(e.target.value);
                setPagina(1);
              }}
              placeholder="Buscar cultivo..."
              className="h-9 w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#22C55E] focus:ring-[3px] focus:ring-[#22C55E]/20"
            />
          </div>
          <div className="relative w-full sm:w-[190px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]">
              <Filter className="h-[14px] w-[14px]" />
            </span>
            <select
              value={estado}
              onChange={(e) => {
                setEstado(e.target.value);
                setPagina(1);
              }}
              className="h-9 w-full appearance-none rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-3 text-[12.5px] text-[#111827] outline-none focus:border-[#22C55E] focus:ring-[3px] focus:ring-[#22C55E]/20"
            >
              <option value="">Todos los estados</option>
              {ESTADOS_CULTIVO.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:ml-auto">
            <Boton
              onClick={() => setFormulario({ abierto: true, cultivo: null })}
              disabled={lotes.length === 0}
              title={lotes.length === 0 ? 'Primero crea un lote' : ''}
            >
              <Plus className="h-[15px] w-[15px]" /> Nuevo cultivo
            </Boton>
          </div>
        </div>

        {cargando ? (
          <div className="border-t border-[#E5E7EB] py-14 text-center">
            <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#d7e9dd] border-t-[#16A34A]" />
            <p className="text-sm text-[#6B7280]">Cargando cultivos...</p>
          </div>
        ) : (
          <div className="border-t border-[#E5E7EB]">
            <TablaCultivos
              cultivos={visibles}
              alVer={setDetalle}
              alEditar={(c) => setFormulario({ abierto: true, cultivo: c })}
              alEliminar={setAEliminar}
            />
          </div>
        )}

        {/* Pie: Mostrando 1–5 de N cultivos · página · Mostrar N por página */}
        <div className="flex flex-col items-center gap-3 border-t border-[#F0F1F3] px-5 py-4 text-[12px] text-[#6B7280] sm:flex-row sm:justify-between">
          <span>
            Mostrando{' '}
            <b className="text-[#111827]">
              {desde}–{hasta}
            </b>{' '}
            de <b className="text-[#111827]">{filtrados.length}</b> cultivos
          </span>
          <div className="flex items-center gap-2">
            <BotonPagina
              onClick={() => setPagina(paginaActual - 1)}
              disabled={paginaActual <= 1}
            >
              <ChevronLeft className="h-[13px] w-[13px]" />
            </BotonPagina>
            <span className="flex h-7 min-w-8 items-center justify-center rounded-md bg-[#0B291A] px-2 font-bold text-white">
              {paginaActual}
            </span>
            <BotonPagina
              onClick={() => setPagina(paginaActual + 1)}
              disabled={paginaActual >= totalPaginas}
            >
              <ChevronRight className="h-[13px] w-[13px]" />
            </BotonPagina>
          </div>
          <span className="flex items-center gap-2">
            Mostrar
            <select
              value={porPagina}
              onChange={(e) => {
                setPorPagina(Number(e.target.value));
                setPagina(1);
              }}
              className="h-[30px] rounded-lg border border-[#E5E7EB] bg-white px-2 text-[12.5px] text-[#111827] outline-none"
            >
              {[5, 10, 20].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            por página
          </span>
        </div>
      </div>

      {formulario.abierto && (
        <FormularioCultivo
          key={formulario.cultivo?.id ?? 'nuevo'}
          abierto
          cultivo={formulario.cultivo}
          lotes={lotes}
          sublotes={sublotes}
          responsables={responsables}
          alCerrar={() => setFormulario({ abierto: false, cultivo: null })}
          alGuardar={guardar}
        />
      )}

      <DetalleCultivo cultivo={detalle} alCerrar={() => setDetalle(null)} />

      <ConfirmarEliminar
        abierto={Boolean(aEliminar)}
        titulo="Eliminar cultivo"
        pregunta="¿Está seguro de que desea eliminar este cultivo?"
        nombre={aEliminar?.nombreCultivo}
        alCancelar={() => setAEliminar(null)}
        alConfirmar={confirmarEliminar}
        cargando={eliminando}
      />
    </AppShell>
  );
}

interface BotonPaginaProps {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}

function BotonPagina({ children, ...props }: BotonPaginaProps) {
  return (
    <button
      type="button"
      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#374151] transition hover:bg-[#F9FAFB] disabled:opacity-40"
      {...props}
    >
      {children}
    </button>
  );
}
