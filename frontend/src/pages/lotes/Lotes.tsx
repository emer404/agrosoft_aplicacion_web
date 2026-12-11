import { useCallback, useEffect, useMemo, useState } from 'react';
import { Map as MapIcon, Plus } from 'lucide-react';

import AppShell from '../../components/AppShell';
import ConfirmarEliminar from '../../components/agro/ConfirmarEliminar';
import { Boton } from '../../components/agro/Modal';
import { mensajeDeError } from '../../components/agro/utilidades';
import DetallesLote from '../../components/lotes/DetallesLote';
import FormularioLote from '../../components/lotes/FormularioLote';
import TarjetaLote from '../../components/lotes/TarjetaLote';
import FormularioSublote from '../../components/sublotes/FormularioSublote';
import { mostrarToast } from '../../components/toastStore';
import {
  actualizarLote,
  crearLote,
  eliminarLote,
} from '../../api/lotes/lotesMutations';
import { obtenerLotes } from '../../api/lotes/lotesQueries';
import type { CrearLoteDto, Lote } from '../../api/lotes/lotesTypes';
import {
  actualizarSublote,
  crearSublote,
  eliminarSublote,
} from '../../api/sublotes/sublotesMutations';
import { obtenerSublotes } from '../../api/sublotes/sublotesQueries';
import type {
  CrearSubloteDto,
  Sublote,
} from '../../api/sublotes/sublotesTypes';

type AEliminar =
  | { tipo: 'lote'; item: Lote }
  | { tipo: 'sublote'; item: Sublote; lote: Lote };

/**
 * Lotes y sublotes: igual a la pantalla de escritorio (y Figma).
 * Tarjetas en dos columnas que se expanden para mostrar la tabla de sublotes.
 */
export default function Lotes() {
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [sublotes, setSublotes] = useState<Sublote[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [errorAccion, setErrorAccion] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [expandidos, setExpandidos] = useState<Set<number>>(() => new Set());

  const [formLote, setFormLote] = useState<{
    abierto: boolean;
    lote: Lote | null;
  }>({ abierto: false, lote: null });
  const [formSublote, setFormSublote] = useState<{
    abierto: boolean;
    lote: Lote | null;
    sublote: Sublote | null;
  }>({ abierto: false, lote: null, sublote: null });
  const [detalle, setDetalle] = useState<Lote | null>(null);
  const [aEliminar, setAEliminar] = useState<AEliminar | null>(null);
  const [eliminando, setEliminando] = useState(false);

  // Carga de datos: se repite cada vez que cambia "version" (después de guardar o eliminar)
  const [version, setVersion] = useState(0);
  const cargar = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let activo = true;
    Promise.all([obtenerLotes(), obtenerSublotes()])
      .then(([l, s]) => {
        if (!activo) return;
        setLotes(Array.isArray(l) ? l : []);
        setSublotes(Array.isArray(s) ? s : []);
        setError('');
      })
      .catch(
        (e) =>
          activo && setError(mensajeDeError(e, 'No se pudieron cargar los lotes.')),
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

  const sublotesDe = useCallback(
    (loteId: number) => sublotes.filter((s) => s.loteId === loteId),
    [sublotes],
  );

  const visibles = useMemo(() => {
    const t = busqueda.trim().toLowerCase();
    if (!t) return lotes;
    return lotes.filter((l) =>
      [l.nombre, l.ubicacion, l.responsable, l.estado].some((v) =>
        String(v ?? '').toLowerCase().includes(t),
      ),
    );
  }, [lotes, busqueda]);

  const responsables = useMemo(
    () =>
      [
        ...new Set(
          [
            ...lotes.map((l) => l.responsable),
            ...sublotes.map((s) => s.responsable),
          ].filter((r): r is string => Boolean(r)),
        ),
      ].sort(),
    [lotes, sublotes],
  );

  const alternar = (id: number) =>
    setExpandidos((actual) => {
      const nuevo = new Set(actual);
      if (nuevo.has(id)) nuevo.delete(id);
      else nuevo.add(id);
      return nuevo;
    });

  // ---------------- Lotes ----------------
  const guardarLote = async (cuerpo: CrearLoteDto) => {
    const editando = Boolean(formLote.lote?.id);
    try {
      if (editando) await actualizarLote(formLote.lote!.id, cuerpo);
      else await crearLote(cuerpo);
      setFormLote({ abierto: false, lote: null });
      setErrorAccion('');
      mostrarToast(editando ? 'Lote actualizado' : 'Lote creado');
      cargar();
    } catch (e) {
      setErrorAccion(mensajeDeError(e, 'No se pudo guardar el lote.'));
    }
  };

  // ---------------- Sublotes ----------------
  const guardarSublote = async (cuerpo: CrearSubloteDto) => {
    const editando = Boolean(formSublote.sublote?.id);
    try {
      if (editando) {
        await actualizarSublote(formSublote.sublote!.id, cuerpo);
      } else {
        await crearSublote(cuerpo);
      }
      if (formSublote.lote) {
        setExpandidos((a) => new Set(a).add(formSublote.lote!.id));
      }
      setFormSublote({ abierto: false, lote: null, sublote: null });
      setErrorAccion('');
      mostrarToast(editando ? 'Sublote actualizado' : 'Sublote agregado');
      cargar();
    } catch (e) {
      setErrorAccion(mensajeDeError(e, 'No se pudo guardar el sublote.'));
    }
  };

  // ---------------- Eliminar ----------------
  const confirmarEliminar = async () => {
    if (!aEliminar) return;
    try {
      setEliminando(true);
      if (aEliminar.tipo === 'lote') {
        await eliminarLote(aEliminar.item.id);
      } else {
        await eliminarSublote(aEliminar.item.id);
      }
      setErrorAccion('');
      mostrarToast(
        aEliminar.tipo === 'lote' ? 'Lote eliminado' : 'Sublote eliminado',
      );
      setAEliminar(null);
      cargar();
    } catch (e) {
      setErrorAccion(mensajeDeError(e, 'No se pudo eliminar.'));
    } finally {
      setEliminando(false);
    }
  };

  return (
    <AppShell
      placeholder="Buscar lote..."
      busqueda={busqueda}
      onBuscar={setBusqueda}
    >
      {/* Encabezado */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-[22px] font-bold text-[#0B291A]">
            <MapIcon className="h-5 w-5" /> Lotes y sublotes
          </h2>
          <p className="mt-1 text-[12.5px] text-[#4B6B5A]">
            Organización espacial de terrenos y subdivisiones productivas de la
            finca
          </p>
        </div>
        <Boton onClick={() => setFormLote({ abierto: true, lote: null })}>
          <Plus className="h-[15px] w-[15px]" /> Agregar lote
        </Boton>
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

      {cargando ? (
        <div className="rounded-xl border border-[#E5E7EB] bg-white py-14 text-center shadow-sm">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#d7e9dd] border-t-[#16A34A]" />
          <p className="text-sm text-[#6B7280]">Cargando lotes...</p>
        </div>
      ) : visibles.length === 0 ? (
        <p className="py-10 text-center text-[13px] text-[#9CA3AF]">
          {lotes.length === 0
            ? 'Aún no hay lotes. Usa "Agregar lote" para crear el primero.'
            : 'No se encontraron lotes.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          {visibles.map((lote) => (
            <TarjetaLote
              key={lote.id}
              lote={lote}
              sublotes={sublotesDe(lote.id)}
              expandida={expandidos.has(lote.id)}
              alAlternar={() => alternar(lote.id)}
              alVer={() => setDetalle(lote)}
              alEditar={() => setFormLote({ abierto: true, lote })}
              alEliminar={() => setAEliminar({ tipo: 'lote', item: lote })}
              alAgregarSublote={() =>
                setFormSublote({ abierto: true, lote, sublote: null })
              }
              alEditarSublote={(s) =>
                setFormSublote({ abierto: true, lote, sublote: s })
              }
              alEliminarSublote={(s) =>
                setAEliminar({ tipo: 'sublote', item: s, lote })
              }
            />
          ))}
        </div>
      )}

      {formLote.abierto && (
        <FormularioLote
          key={formLote.lote?.id ?? 'nuevo'}
          abierto
          lote={formLote.lote}
          responsables={responsables}
          alCerrar={() => setFormLote({ abierto: false, lote: null })}
          alGuardar={guardarLote}
        />
      )}

      {formSublote.abierto && formSublote.lote && (
        <FormularioSublote
          key={formSublote.sublote?.id ?? 'nuevo'}
          abierto
          lote={formSublote.lote}
          sublote={formSublote.sublote}
          sublotesDelLote={sublotesDe(formSublote.lote.id)}
          responsables={responsables}
          alCerrar={() =>
            setFormSublote({ abierto: false, lote: null, sublote: null })
          }
          alGuardar={guardarSublote}
        />
      )}

      <DetallesLote
        lote={detalle}
        sublotes={detalle ? sublotesDe(detalle.id) : []}
        alCerrar={() => setDetalle(null)}
      />

      <ConfirmarEliminar
        abierto={Boolean(aEliminar)}
        titulo={
          aEliminar?.tipo === 'lote' ? 'Eliminar lote' : 'Eliminar sublote'
        }
        pregunta={
          aEliminar?.tipo === 'lote'
            ? '¿Está seguro de que desea eliminar este lote? También se eliminarán sus sublotes.'
            : '¿Está seguro de que desea eliminar este sublote?'
        }
        nombre={
          aEliminar?.tipo === 'lote'
            ? aEliminar.item.nombre
            : aEliminar?.tipo === 'sublote'
              ? `${aEliminar.item.nombre} · ${aEliminar.lote.nombre}`
              : ''
        }
        alCancelar={() => setAEliminar(null)}
        alConfirmar={confirmarEliminar}
        cargando={eliminando}
      />
    </AppShell>
  );
}
