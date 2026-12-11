import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Filter,
  Globe,
  Plus,
  Search,
  Settings2,
} from 'lucide-react';

import AppShell from '../../components/AppShell';
import ConfirmarEliminar from '../../components/agro/ConfirmarEliminar';
import { Boton } from '../../components/agro/Modal';
import { mensajeDeError } from '../../components/agro/utilidades';
import { mostrarToast } from '../../components/toastStore';
import CatalogosWiki from '../../components/wiki/CatalogosWiki';
import DetalleEpa from '../../components/wiki/DetalleEpa';
import DetalleFichaAgroVision from '../../components/wiki/DetalleFichaAgroVision';
import FormularioEpa from '../../components/wiki/FormularioEpa';
import TarjetaEpa from '../../components/wiki/TarjetaEpa';
import TarjetaFichaAgroVision from '../../components/wiki/TarjetaFichaAgroVision';
import {
  actualizarEpa,
  crearEpa,
  desvincularEpaTipoCultivo,
  eliminarEpa,
  vincularEpaTipoCultivo,
} from '../../api/wiki_agronomica/wikiAgronomicaMutations';
import {
  obtenerEpas,
  obtenerEpasTiposCultivo,
  obtenerTiposCultivosWiki,
  obtenerWikiTiposEpa,
} from '../../api/wiki_agronomica/wikiAgronomicaQueries';
import type {
  CrearEpaDto,
  Epa,
  EpaTipoCultivoWiki,
  TipoCultivoWiki,
  WikiTipoEpa,
} from '../../api/wiki_agronomica/wikiAgronomicaTypes';
import {
  SEVERIDADES_EPA,
  TIPOS_EPA,
} from '../../api/wiki_agronomica/wikiAgronomicaTypes';
import { useUsuarioSesion } from '../../api/login/useUsuarioSesion';
import { obtenerCatalogoAgroVision } from '../../api/agrovision/agroVisionApi';
import { fichaAEpaBorrador } from '../../api/agrovision/fichaAEpa';
import type {
  FichaAgroVision,
  TipoFichaAgroVision,
} from '../../api/agrovision/agroVisionTypes';
import {
  ETIQUETA_TIPO_FICHA,
  FUENTE_AGROVISION,
  TIPOS_FICHA_AGROVISION,
} from '../../api/agrovision/agroVisionTypes';

/** Rol ADMIN sembrado en la base (rolId 1). */
const ES_ADMIN = (rolId: number | undefined) => rolId === 1;

type FuenteWiki = 'local' | 'externa';

/** Normaliza para comparar nombres de cultivo entre fuentes. */
const normalizar = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();

/**
 * Wiki Agronomica (EPA): catalago local de enfermedades, plagas, arvenses y
 * deficiencias mas, como fuente externa de solo lectura, el catalogo de
 * AgroVision (SENA). Consume /epas, /wiki-tipos-epa, /tipos-cultivos-wiki y
 * /epas-tipos-cultivo del backend local; AgroVision no reemplaza esos
 * modulos, solo se consulta y se puede importar una copia editable.
 */
export default function WikiAgronomica() {
  const sesion = useUsuarioSesion();
  const admin = ES_ADMIN(sesion?.rolId);

  const [epas, setEpas] = useState<Epa[]>([]);
  const [wikiTipos, setWikiTipos] = useState<WikiTipoEpa[]>([]);
  const [tiposCultivos, setTiposCultivos] = useState<TipoCultivoWiki[]>([]);
  const [relaciones, setRelaciones] = useState<EpaTipoCultivoWiki[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [errorAccion, setErrorAccion] = useState('');

  const [texto, setTexto] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [tipo, setTipo] = useState('');
  const [severidad, setSeveridad] = useState('');
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(6);

  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    epa: Epa | null;
    borrador: CrearEpaDto | null;
    clave: string;
    tiposVinculadosIds: number[];
  }>({ abierto: false, epa: null, borrador: null, clave: 'nuevo', tiposVinculadosIds: [] });
  const [detalle, setDetalle] = useState<Epa | null>(null);
  const [aEliminar, setAEliminar] = useState<Epa | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [catalogosAbiertos, setCatalogosAbiertos] = useState(false);

  // Fuente externa AgroVision: se carga una sola vez al activar la pestana
  // (el cliente ya cachea en memoria; limite 300 req/min por IP).
  const [fuente, setFuente] = useState<FuenteWiki>('local');
  const [fichas, setFichas] = useState<FichaAgroVision[]>([]);
  const [cargandoExterna, setCargandoExterna] = useState(false);
  const [errorExterna, setErrorExterna] = useState('');
  const [cargoExterna, setCargoExterna] = useState(false);
  const [textoExterna, setTextoExterna] = useState('');
  const [tipoExterna, setTipoExterna] = useState<TipoFichaAgroVision | ''>('');
  const [detalleExterno, setDetalleExterno] = useState<FichaAgroVision | null>(null);

  const [version, setVersion] = useState(0);
  const cargar = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let activo = true;
    Promise.all([
      obtenerEpas(),
      obtenerWikiTiposEpa(),
      obtenerTiposCultivosWiki(),
      obtenerEpasTiposCultivo(),
    ])
      .then(([e, w, t, r]) => {
        if (!activo) return;
        setEpas(Array.isArray(e) ? e : []);
        setWikiTipos(Array.isArray(w) ? w : []);
        setTiposCultivos(Array.isArray(t) ? t : []);
        setRelaciones(Array.isArray(r) ? r : []);
        setError('');
      })
      .catch(
        (e) =>
          activo &&
          setError(
            mensajeDeError(e, 'No se pudo cargar la Wiki Agronómica.'),
          ),
      )
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [version]);

  const nombrePorTipoCultivo = useMemo(() => {
    const mapa = new Map<number, string>();
    for (const tipoCultivo of tiposCultivos) {
      mapa.set(tipoCultivo.id, tipoCultivo.nombre);
    }
    return mapa;
  }, [tiposCultivos]);

  /** Nombres del catálogo vinculados a una EPA por /epas-tipos-cultivo. */
  const cultivosVinculados = useCallback(
    (epaId: number): string[] =>
      relaciones
        .filter((r) => r.epaId === epaId)
        .map((r) => nombrePorTipoCultivo.get(r.tipoCultivoWikiId))
        .filter((nombre): nombre is string => Boolean(nombre)),
    [relaciones, nombrePorTipoCultivo],
  );

  const filtradas = useMemo(() => {
    const t = `${texto} ${busqueda}`.trim().toLowerCase();
    return epas.filter((epa) => {
      const coincide =
        !t ||
        [
          epa.nombre,
          epa.nombreCientifico,
          epa.agenteCausal,
          epa.descripcion,
          epa.sintomas,
          ...(epa.tags ?? []),
          ...(epa.cultivosAfectados ?? []),
          ...cultivosVinculados(epa.id),
        ].some((v) => String(v ?? '').toLowerCase().includes(t));
      return (
        coincide &&
        (!tipo || epa.tipoEpa === tipo) &&
        (!severidad || epa.severidad === severidad)
      );
    });
  }, [epas, texto, busqueda, tipo, severidad, cultivosVinculados]);

  const filtradasExterna = useMemo(() => {
    const t = textoExterna.trim().toLowerCase();
    return fichas.filter((ficha) => {
      const coincide =
        !t ||
        [
          ficha.nombreComun,
          ficha.nombreCientifico,
          ficha.clave,
          ficha.cultivo,
          ficha.descripcion,
          ficha.sintomas,
          ...(ficha.sinonimos ?? []),
          ...(ficha.organosAfectados ?? []),
          ...(ficha.hospederos ?? []),
        ].some((v) => String(v ?? '').toLowerCase().includes(t));
      return coincide && (!tipoExterna || ficha.tipo === tipoExterna);
    });
  }, [fichas, textoExterna, tipoExterna]);

  const cargarExterna = useCallback(async () => {
    setCargandoExterna(true);
    setErrorExterna('');
    try {
      const catalogo = await obtenerCatalogoAgroVision();
      setFichas(Array.isArray(catalogo.fichas) ? catalogo.fichas : []);
      setCargoExterna(true);
    } catch (e) {
      setErrorExterna(
        e instanceof Error
          ? e.message
          : mensajeDeError(
              e,
              'No se pudo cargar el catálogo externo de AgroVision.',
            ),
      );
    } finally {
      setCargandoExterna(false);
      // Evita reintentos automáticos en bucle si AgroVision falla: el
      // botón Reintentar vuelve a llamar cargarExterna manualmente.
      setCargoExterna(true);
    }
  }, []);

  // Sin efecto de carga: la primera carga se dispara desde el clic en la
  // pestaña (abrirExterna) y el Reintentar desde su boton. Asi no hay
  // setState sincrono dentro de un efecto.
  const abrirExterna = () => {
    setFuente('externa');
    if (!cargoExterna && !cargandoExterna) void cargarExterna();
  };

  const importarExterna = (ficha: FichaAgroVision) => {
    const borrador = fichaAEpaBorrador(ficha);
    if (!borrador) {
      mostrarToast(
        'Esta ficha no se puede importar: no es una enfermedad, plaga o deficiencia.',
      );
      setErrorAccion(
        'No se puede importar una ficha de hoja sana como EPA local.',
      );
      return;
    }
    const nombres = (borrador.cultivosAfectados ?? []).map(normalizar);
    const ids = tiposCultivos
      .filter((tipoCultivo) => nombres.includes(normalizar(tipoCultivo.nombre)))
      .map((tipoCultivo) => tipoCultivo.id);
    setDetalleExterno(null);
    setFormulario({
      abierto: true,
      epa: null,
      borrador,
      clave: `import-${ficha.clave}`,
      tiposVinculadosIds: ids,
    });
  };

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = filtradas.slice(
    (paginaActual - 1) * porPagina,
    paginaActual * porPagina,
  );
  const desde =
    filtradas.length === 0 ? 0 : (paginaActual - 1) * porPagina + 1;
  const hasta = Math.min(filtradas.length, paginaActual * porPagina);

  const reintentar = () => {
    setCargando(true);
    setError('');
    cargar();
  };

  const abrirNuevo = () =>
    setFormulario({
      abierto: true,
      epa: null,
      borrador: null,
      clave: 'nuevo',
      tiposVinculadosIds: [],
    });

  const abrirEdicion = (epa: Epa) => {
    const ids = relaciones
      .filter((r) => r.epaId === epa.id)
      .map((r) => r.tipoCultivoWikiId);
    setFormulario({
      abierto: true,
      epa,
      borrador: null,
      clave: String(epa.id),
      tiposVinculadosIds: ids,
    });
  };

  /** Sincroniza la tabla epa_tipos_cultivos_wiki con la selección del formulario. */
  const sincronizarVinculos = async (epaId: number, tipoIds: number[]) => {
    const actuales = relaciones
      .filter((r) => r.epaId === epaId)
      .map((r) => r.tipoCultivoWikiId);
    const agregar = tipoIds.filter((id) => !actuales.includes(id));
    const quitar = actuales.filter((id) => !tipoIds.includes(id));

    await Promise.all([
      ...agregar.map((id) => vincularEpaTipoCultivo(epaId, id)),
      ...quitar.map((id) => desvincularEpaTipoCultivo(epaId, id)),
    ]);
  };

  const guardar = async (cuerpo: CrearEpaDto, tipoIds: number[]) => {
    const editando = Boolean(formulario.epa?.id);
    try {
      const guardada = editando
        ? await actualizarEpa(formulario.epa!.id, cuerpo)
        : await crearEpa(cuerpo);
      await sincronizarVinculos(guardada.id, tipoIds);
      const veniaDeExterna = Boolean(formulario.borrador);
      setFormulario({
        abierto: false,
        epa: null,
        borrador: null,
        clave: 'nuevo',
        tiposVinculadosIds: [],
      });
      if (veniaDeExterna) setFuente('local');
      setErrorAccion('');
      mostrarToast(
        editando ? 'Registro EPA actualizado' : 'Registro EPA creado',
      );
      cargar();
    } catch (e) {
      setErrorAccion(
        mensajeDeError(e, 'No se pudo guardar el registro EPA.'),
      );
    }
  };

  const confirmarEliminar = async () => {
    if (!aEliminar) return;
    try {
      setEliminando(true);
      await eliminarEpa(aEliminar.id);
      setAEliminar(null);
      setErrorAccion('');
      mostrarToast('Registro EPA eliminado');
      cargar();
    } catch (e) {
      setErrorAccion(
        mensajeDeError(e, 'No se pudo eliminar el registro EPA.'),
      );
    } finally {
      setEliminando(false);
    }
  };

  return (
    <AppShell
      placeholder="Buscar en la wiki..."
      busqueda={busqueda}
      onBuscar={setBusqueda}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-bold text-[#0B291A]">
            Wiki Agronómica
          </h2>
          <p className="mt-1 max-w-[640px] text-[12.5px] text-[#4B6B5A]">
            Consulta enfermedades, plagas, arvenses y deficiencias: síntomas,
            manejo, estacionalidad y cultivos afectados.
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-[#9CA3AF]">
            <Globe className="h-[13px] w-[13px]" /> Fuente externa:{' '}
            {FUENTE_AGROVISION}
          </p>
        </div>
        {fuente === 'local' && (
        <div className="flex items-center gap-2">
          {admin && (
            <Boton
              estilo="secundario"
              onClick={() => setCatalogosAbiertos(true)}
            >
              <Settings2 className="h-[15px] w-[15px]" /> Catálogos
            </Boton>
          )}
          <Boton onClick={abrirNuevo}>
            <Plus className="h-[15px] w-[15px]" /> Nuevo registro
          </Boton>
        </div>
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <BotonPestana
          activo={fuente === 'local'}
          onClick={() => setFuente('local')}
        >
          <BookOpen className="h-[14px] w-[14px]" /> Registros locales
        </BotonPestana>
        <BotonPestana
          activo={fuente === 'externa'}
          onClick={abrirExterna}
        >
          <Globe className="h-[14px] w-[14px]" /> AgroVision (externa)
        </BotonPestana>
      </div>

      {fuente === 'externa' && (
        <p className="mb-4 rounded-[10px] border border-blue-100 bg-blue-50 px-4 py-3 text-[12.5px] leading-relaxed text-blue-900">
          Catalogo externo de AgroVision (SENA), de solo lectura. Al importar
          una ficha se guarda una copia <b>editable</b> en los registros
          locales; AgroVision no se modifica. Si una ficha no esta avalada,
          tratala como informacion de apoyo.
        </p>
      )}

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

      {fuente === 'local' && (
      <div className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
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
              placeholder="Buscar por nombre, síntoma o etiqueta..."
              className="h-9 w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#22C55E] focus:ring-[3px] focus:ring-[#22C55E]/20"
            />
          </div>
          <div className="relative w-full sm:w-[180px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]">
              <Filter className="h-[14px] w-[14px]" />
            </span>
            <select
              value={tipo}
              onChange={(e) => {
                setTipo(e.target.value);
                setPagina(1);
              }}
              className="h-9 w-full appearance-none rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-3 text-[12.5px] text-[#111827] outline-none focus:border-[#22C55E] focus:ring-[3px] focus:ring-[#22C55E]/20"
            >
              <option value="">Todos los tipos</option>
              {TIPOS_EPA.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="relative w-full sm:w-[170px]">
            <select
              value={severidad}
              onChange={(e) => {
                setSeveridad(e.target.value);
                setPagina(1);
              }}
              className="h-9 w-full appearance-none rounded-lg border border-[#E5E7EB] bg-white px-3 text-[12.5px] text-[#111827] outline-none focus:border-[#22C55E] focus:ring-[3px] focus:ring-[#22C55E]/20"
            >
              <option value="">Toda severidad</option>
              {SEVERIDADES_EPA.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {cargando ? (
          <div className="border-t border-[#E5E7EB] py-14 text-center">
            <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#d7e9dd] border-t-[#16A34A]" />
            <p className="text-sm text-[#6B7280]">
              Cargando Wiki Agronómica...
            </p>
          </div>
        ) : visibles.length === 0 ? (
          <div className="border-t border-[#E5E7EB] py-14 text-center">
            <BookOpen className="mx-auto mb-2 h-8 w-8 text-[#D1D5DB]" />
            <p className="text-[14px] font-semibold text-[#374151]">
              {epas.length === 0
                ? 'La wiki todavía no tiene registros.'
                : 'No se encontraron registros con esos filtros.'}
            </p>
            <p className="mt-1 text-[12px] text-[#9CA3AF]">
              {epas.length === 0
                ? 'Crea el primer registro EPA o revisa los catálogos.'
                : 'Prueba con otro término de búsqueda.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 border-t border-[#E5E7EB] p-5 md:grid-cols-2 xl:grid-cols-3">
            {visibles.map((epa) => (
              <TarjetaEpa
                key={epa.id}
                epa={epa}
                cultivosVinculados={cultivosVinculados(epa.id)}
                alVer={() => setDetalle(epa)}
                alEditar={() => abrirEdicion(epa)}
                alEliminar={() => setAEliminar(epa)}
              />
            ))}
          </div>
        )}

        <div className="flex flex-col items-center gap-3 border-t border-[#F0F1F3] px-5 py-4 text-[12px] text-[#6B7280] sm:flex-row sm:justify-between">
          <span>
            Mostrando{' '}
            <b className="text-[#111827]">
              {desde}–{hasta}
            </b>{' '}
            de <b className="text-[#111827]">{filtradas.length}</b> registros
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
              {[6, 12, 24].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            por página
          </span>
        </div>
      </div>
      )}

      {fuente === 'externa' && (
        <div className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-[300px]">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]">
                <Search className="h-[15px] w-[15px]" />
              </span>
              <input
                value={textoExterna}
                onChange={(e) => setTextoExterna(e.target.value)}
                placeholder="Buscar en AgroVision por nombre o síntoma..."
                className="h-9 w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 text-[13px] outline-none placeholder:text-[#9CA3AF] focus:border-[#3B82F6] focus:ring-[3px] focus:ring-[#3B82F6]/20"
              />
            </div>
            <div className="relative w-full sm:w-[190px]">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]">
                <Filter className="h-[14px] w-[14px]" />
              </span>
              <select
                value={tipoExterna}
                onChange={(e) =>
                  setTipoExterna(e.target.value as TipoFichaAgroVision | '')
                }
                className="h-9 w-full appearance-none rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-3 text-[12.5px] text-[#111827] outline-none focus:border-[#3B82F6] focus:ring-[3px] focus:ring-[#3B82F6]/20"
              >
                <option value="">Todos los tipos</option>
                {TIPOS_FICHA_AGROVISION.map((t) => (
                  <option key={t} value={t}>
                    {ETIQUETA_TIPO_FICHA[t]}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-[12px] text-[#6B7280]">
              {filtradasExterna.length} fichas de AgroVision
            </span>
          </div>

          <div className="border-t border-[#E5E7EB] p-5">
            {cargandoExterna ? (
              <div className="py-14 text-center">
                <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#dbeafe] border-t-[#2563EB]" />
                <p className="text-sm text-[#6B7280]">
                  Cargando catálogo externo de AgroVision...
                </p>
              </div>
            ) : errorExterna ? (
              <div className="flex flex-col items-center gap-3 py-10 text-center">
                <Globe className="h-8 w-8 text-[#BFDBFE]" />
                <p className="max-w-[480px] text-[13px] leading-relaxed text-[#B91C1C]">
                  {errorExterna}
                </p>
                <Boton estilo="secundario" onClick={() => void cargarExterna()}>
                  Reintentar
                </Boton>
              </div>
            ) : filtradasExterna.length === 0 ? (
              <div className="py-14 text-center">
                <Globe className="mx-auto mb-2 h-8 w-8 text-[#D1D5DB]" />
                <p className="text-[14px] font-semibold text-[#374151]">
                  No se encontraron fichas con esos filtros.
                </p>
                <p className="mt-1 text-[12px] text-[#9CA3AF]">
                  Prueba con otro término de búsqueda o cambia el tipo.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filtradasExterna.map((ficha) => (
                  <TarjetaFichaAgroVision
                    key={ficha.id ?? ficha.clave}
                    ficha={ficha}
                    alVer={() => setDetalleExterno(ficha)}
                    alImportar={() => importarExterna(ficha)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {formulario.abierto && (
        <FormularioEpa
          key={formulario.clave}
          abierto
          epa={formulario.epa}
          borrador={formulario.borrador}
          tiposCultivosWiki={tiposCultivos}
          tiposVinculadosIds={formulario.tiposVinculadosIds}
          alCerrar={() =>
            setFormulario({
              abierto: false,
              epa: null,
              borrador: null,
              clave: 'nuevo',
              tiposVinculadosIds: [],
            })
          }
          alGuardar={guardar}
        />
      )}

      <DetalleEpa
        epa={detalle}
        cultivosVinculados={detalle ? cultivosVinculados(detalle.id) : []}
        alCerrar={() => setDetalle(null)}
      />

      <DetalleFichaAgroVision
        ficha={detalleExterno}
        alCerrar={() => setDetalleExterno(null)}
        alImportar={importarExterna}
      />

      {admin && (
        <CatalogosWiki
          abierto={catalogosAbiertos}
          tiposCultivosWiki={tiposCultivos}
          wikiTiposEpa={wikiTipos}
          alCerrar={() => setCatalogosAbiertos(false)}
          alCambiar={cargar}
        />
      )}

      <ConfirmarEliminar
        abierto={Boolean(aEliminar)}
        titulo="Eliminar registro EPA"
        pregunta="¿Está seguro de que desea eliminar este registro de la wiki?"
        nombre={aEliminar?.nombre}
        alCancelar={() => setAEliminar(null)}
        alConfirmar={confirmarEliminar}
        cargando={eliminando}
      />
    </AppShell>
  );
}

interface BotonPestanaProps {
  children: React.ReactNode;
  onClick: () => void;
  activo?: boolean;
}

function BotonPestana({ children, onClick, activo }: BotonPestanaProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={Boolean(activo)}
      className={`inline-flex h-[34px] items-center gap-2 rounded-full border px-3.5 text-[12.5px] font-bold transition ${
        activo
          ? 'border-[#14442A] bg-[#14442A] text-white'
          : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F9FAFB]'
      }`}
    >
      {children}
    </button>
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
