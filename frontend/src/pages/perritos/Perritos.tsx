import { useCallback, useEffect, useMemo, useState } from 'react';
import { PawPrint, Plus } from 'lucide-react';

import AppShell from '../../components/AppShell';
import ConfirmarEliminar from '../../components/agro/ConfirmarEliminar';
import { Seleccion } from '../../components/agro/Campo';
import { Boton } from '../../components/agro/Modal';
import { mensajeDeError } from '../../components/agro/utilidades';
import AnularVenta from '../../components/perritos/AnularVenta';
import FormularioPerrito from '../../components/perritos/FormularioPerrito';
import FormularioVenta from '../../components/perritos/FormularioVenta';
import TablaVentas from '../../components/perritos/TablaVentas';
import TarjetaPerrito from '../../components/perritos/TarjetaPerrito';
import { precioCop } from '../../components/perritos/utilidades';
import { mostrarToast } from '../../components/toastStore';
import {
  actualizarPerrito,
  anularVentaPerrito,
  crearPerrito,
  eliminarPerrito,
  venderPerrito,
} from '../../api/perritos/perritosMutations';
import {
  obtenerPerritos,
  obtenerVentasPerritos,
} from '../../api/perritos/perritosQueries';
import {
  ESTADOS_PERRITO,
  SEXOS_PERRITO,
  type GuardarPerritoDto,
  type Perrito,
  type VenderPerritoDto,
  type VentaPerrito,
} from '../../api/perritos/perritosTypes';

type Pestana = 'perritos' | 'ventas';

/** Mensaje claro para el 403 de anular (requiere el permiso ventas:anular). */
const mensajeAccion = (error: unknown, porDefecto: string) =>
  (error as { response?: { status?: number } })?.response?.status === 403
    ? 'No tienes permiso para esta acción. Pide a un administrador que la realice.'
    : mensajeDeError(error, porDefecto);

/** Venta de perritos: catálogo con filtros y el historial de ventas. */
export default function Perritos() {
  const [perritos, setPerritos] = useState<Perrito[]>([]);
  const [ventas, setVentas] = useState<VentaPerrito[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [errorAccion, setErrorAccion] = useState('');

  const [pestana, setPestana] = useState<Pestana>('perritos');
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroSexo, setFiltroSexo] = useState('');

  const [formPerrito, setFormPerrito] = useState<{ abierto: boolean; perrito: Perrito | null }>({
    abierto: false,
    perrito: null,
  });
  const [aVender, setAVender] = useState<Perrito | null>(null);
  const [aEliminar, setAEliminar] = useState<Perrito | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [aAnular, setAAnular] = useState<VentaPerrito | null>(null);

  // Recarga cuando cambia "version" (después de guardar, vender, anular o eliminar).
  const [version, setVersion] = useState(0);
  const cargar = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let activo = true;
    Promise.all([obtenerPerritos(), obtenerVentasPerritos()])
      .then(([p, v]) => {
        if (!activo) return;
        setPerritos(Array.isArray(p) ? p : []);
        setVentas(Array.isArray(v) ? v : []);
        setError('');
      })
      .catch(
        (e) => activo && setError(mensajeDeError(e, 'No se pudieron cargar los perritos.')),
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

  const visibles = useMemo(() => {
    const t = busqueda.trim().toLowerCase();
    return perritos.filter(
      (p) =>
        (!filtroEstado || p.estado === filtroEstado) &&
        (!filtroSexo || p.sexo === filtroSexo) &&
        (!t ||
          [p.nombre, p.raza, p.color, p.microchip].some((v) =>
            String(v ?? '').toLowerCase().includes(t),
          )),
    );
  }, [perritos, busqueda, filtroEstado, filtroSexo]);

  const resumen = useMemo(() => {
    const completadas = ventas.filter((v) => v.estado === 'Completada');
    return {
      disponibles: perritos.filter((p) => p.estado === 'Disponible').length,
      reservados: perritos.filter((p) => p.estado === 'Reservado').length,
      vendidos: completadas.length,
      ingresos: completadas.reduce((total, v) => total + v.precioVenta, 0),
    };
  }, [perritos, ventas]);

  // ---------------- Acciones ----------------
  const guardarPerrito = async (cuerpo: GuardarPerritoDto) => {
    const editando = formPerrito.perrito;
    try {
      if (editando) await actualizarPerrito(editando.id, cuerpo);
      else await crearPerrito(cuerpo);
      setFormPerrito({ abierto: false, perrito: null });
      setErrorAccion('');
      mostrarToast(editando ? 'Perrito actualizado' : 'Perrito registrado');
      cargar();
    } catch (e) {
      throw new Error(mensajeAccion(e, 'No se pudo guardar el perrito.'), { cause: e });
    }
  };

  const vender = async (cuerpo: VenderPerritoDto) => {
    try {
      const venta = await venderPerrito(cuerpo);
      setAVender(null);
      setErrorAccion('');
      mostrarToast(`Venta registrada por ${precioCop(venta.precioVenta)}`);
      cargar();
    } catch (e) {
      throw new Error(mensajeAccion(e, 'No se pudo registrar la venta.'), { cause: e });
    }
  };

  const confirmarEliminar = async () => {
    if (!aEliminar) return;
    try {
      setEliminando(true);
      await eliminarPerrito(aEliminar.id);
      setErrorAccion('');
      mostrarToast('Perrito eliminado');
      setAEliminar(null);
      cargar();
    } catch (e) {
      setErrorAccion(mensajeAccion(e, 'No se pudo eliminar el perrito.'));
    } finally {
      setEliminando(false);
    }
  };

  const anular = async (motivo: string) => {
    if (!aAnular) return;
    try {
      await anularVentaPerrito(aAnular.id, motivo);
      setAAnular(null);
      setErrorAccion('');
      mostrarToast('Venta anulada: el perrito vuelve a estar disponible');
      cargar();
    } catch (e) {
      throw new Error(mensajeAccion(e, 'No se pudo anular la venta.'), { cause: e });
    }
  };

  const tarjetasResumen = [
    { etiqueta: 'Disponibles', valor: String(resumen.disponibles) },
    { etiqueta: 'Reservados', valor: String(resumen.reservados) },
    { etiqueta: 'Vendidos', valor: String(resumen.vendidos) },
    { etiqueta: 'Ingresos por ventas', valor: precioCop(resumen.ingresos) },
  ];

  return (
    <AppShell
      placeholder="Buscar por nombre, raza, color o microchip..."
      busqueda={busqueda}
      onBuscar={setBusqueda}
    >
      {/* Encabezado */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-[22px] font-bold text-[#0B291A]">
            <PawPrint className="h-5 w-5" /> Venta de perritos
          </h2>
          <p className="mt-1 text-[12.5px] text-[#4B6B5A]">
            Catálogo de cachorros, reservas y registro de ventas
          </p>
        </div>
        <Boton onClick={() => setFormPerrito({ abierto: true, perrito: null })}>
          <Plus className="h-[15px] w-[15px]" /> Registrar perrito
        </Boton>
      </div>

      {error && (
        <div className="mb-4 flex items-center justify-between rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button type="button" onClick={reintentar} className="font-semibold underline">
            Reintentar
          </button>
        </div>
      )}

      {errorAccion && (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-3 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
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

      {/* Resumen */}
      {!cargando && !error && (
        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tarjetasResumen.map((t) => (
            <div
              key={t.etiqueta}
              className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 shadow-sm"
            >
              <p className="text-[11.5px] font-semibold uppercase tracking-wide text-[#6B7280]">
                {t.etiqueta}
              </p>
              <p className="mt-1 truncate text-[20px] font-bold text-[#111827]">{t.valor}</p>
            </div>
          ))}
        </div>
      )}

      {/* Pestañas */}
      <div role="tablist" className="mb-4 flex gap-1 border-b border-[#E5E7EB]">
        {(
          [
            ['perritos', `Perritos (${perritos.length})`],
            ['ventas', `Ventas (${ventas.length})`],
          ] as const
        ).map(([valor, texto]) => (
          <button
            key={valor}
            type="button"
            role="tab"
            aria-selected={pestana === valor}
            onClick={() => setPestana(valor)}
            className={`-mb-px border-b-2 px-4 py-2 text-[13px] font-semibold transition ${
              pestana === valor
                ? 'border-[#14442A] text-[#14442A]'
                : 'border-transparent text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            {texto}
          </button>
        ))}
      </div>

      {cargando ? (
        <div className="rounded-xl border border-[#E5E7EB] bg-white py-14 text-center shadow-sm">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#d7e9dd] border-t-[#16A34A]" />
          <p className="text-sm text-[#6B7280]">Cargando perritos...</p>
        </div>
      ) : pestana === 'ventas' ? (
        <TablaVentas ventas={ventas} alAnular={setAAnular} />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-3">
            <Seleccion
              aria-label="Filtrar por estado"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              opciones={ESTADOS_PERRITO}
              vacio="Todos los estados"
              className="!w-auto min-w-[170px]"
            />
            <Seleccion
              aria-label="Filtrar por sexo"
              value={filtroSexo}
              onChange={(e) => setFiltroSexo(e.target.value)}
              opciones={SEXOS_PERRITO}
              vacio="Machos y hembras"
              className="!w-auto min-w-[170px]"
            />
          </div>

          {visibles.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-[#9CA3AF]">
              {perritos.length === 0
                ? 'Aún no hay perritos. Usa "Registrar perrito" para agregar el primero.'
                : 'Ningún perrito coincide con la búsqueda o los filtros.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibles.map((perrito) => (
                <TarjetaPerrito
                  key={perrito.id}
                  perrito={perrito}
                  alVender={() => setAVender(perrito)}
                  alEditar={() => setFormPerrito({ abierto: true, perrito })}
                  alEliminar={() => setAEliminar(perrito)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {formPerrito.abierto && (
        <FormularioPerrito
          key={formPerrito.perrito?.id ?? 'nuevo'}
          perrito={formPerrito.perrito}
          alCerrar={() => setFormPerrito({ abierto: false, perrito: null })}
          alGuardar={guardarPerrito}
        />
      )}

      {aVender && (
        <FormularioVenta
          key={aVender.id}
          perrito={aVender}
          alCerrar={() => setAVender(null)}
          alVender={vender}
        />
      )}

      {aAnular && (
        <AnularVenta
          key={aAnular.id}
          venta={aAnular}
          alCerrar={() => setAAnular(null)}
          alAnular={anular}
        />
      )}

      <ConfirmarEliminar
        abierto={Boolean(aEliminar)}
        titulo="Eliminar perrito"
        pregunta="¿Está seguro de que desea eliminar este perrito del catálogo?"
        nombre={aEliminar ? `${aEliminar.nombre} · ${aEliminar.raza}` : ''}
        alCancelar={() => setAEliminar(null)}
        alConfirmar={confirmarEliminar}
        cargando={eliminando}
      />
    </AppShell>
  );
}
