import { useState } from 'react';
import { BookOpen } from 'lucide-react';

import type {
  CrearEpaDto,
  Epa,
  TipoCultivoWiki,
} from '../../api/wiki_agronomica/wikiAgronomicaTypes';
import {
  NOMBRES_MES,
  SEVERIDADES_EPA,
  TIPOS_EPA,
} from '../../api/wiki_agronomica/wikiAgronomicaTypes';
import { AreaTexto, Campo, Entrada, Seleccion } from '../agro/Campo';
import Modal, { Boton } from '../agro/Modal';
import { aFechaInput, aNumero } from '../agro/utilidades';

/** "a, b, c" → ["a", "b", "c"], sin vacíos. */
const aLista = (texto: string): string[] =>
  texto
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);

const VACIO = {
  nombre: '',
  tipoEpa: TIPOS_EPA[0] as string,
  nombreCientifico: '',
  agenteCausal: '',
  severidad: 'MEDIA',
  incidencia: '0',
  ultimaDeteccion: '',
  descripcion: '',
  sintomas: '',
  manejoYControl: '',
  temporadas: '',
  notasEstacionalidad: '',
  tags: '',
  fotosSintomas: '',
  fotosGenerales: '',
};

type Formulario = typeof VACIO;
type Errores = Partial<Record<keyof Formulario, string>>;

interface Props {
  abierto: boolean;
  epa: Epa | null;
  /** Borrador precargado al importar una ficha externa (AgroVision). */
  borrador?: CrearEpaDto | null;
  tiposCultivosWiki: TipoCultivoWiki[];
  /** IDs del catálogo ya vinculados a la EPA (tabla epa_tipos_cultivos_wiki). */
  tiposVinculadosIds: number[];
  alCerrar: () => void;
  alGuardar: (
    cuerpo: CrearEpaDto,
    tiposCultivosWikiIds: number[],
  ) => Promise<void>;
}

/** Alta y edición de una EPA con sus meses y tipos de cultivo vinculados. */
export default function FormularioEpa({
  abierto,
  epa,
  borrador,
  tiposCultivosWiki,
  tiposVinculadosIds,
  alCerrar,
  alGuardar,
}: Props) {
  const editando = Boolean(epa?.id);

  const [datos, setDatos] = useState<Formulario>(() =>
    epa
      ? {
          nombre: epa.nombre ?? '',
          tipoEpa: epa.tipoEpa || TIPOS_EPA[0],
          nombreCientifico: epa.nombreCientifico ?? '',
          agenteCausal: epa.agenteCausal ?? '',
          severidad: epa.severidad || 'MEDIA',
          incidencia: String(epa.incidencia ?? 0),
          ultimaDeteccion: aFechaInput(epa.ultimaDeteccion),
          descripcion: epa.descripcion ?? '',
          sintomas: epa.sintomas ?? '',
          manejoYControl: epa.manejoYControl ?? '',
          temporadas: (epa.temporadas ?? []).join(', '),
          notasEstacionalidad: epa.notasEstacionalidad ?? '',
          tags: (epa.tags ?? []).join(', '),
          fotosSintomas: (epa.fotosSintomas ?? []).join(', '),
          fotosGenerales: (epa.fotosGenerales ?? []).join(', '),
        }
      : borrador
        ? {
            nombre: borrador.nombre ?? '',
            tipoEpa: borrador.tipoEpa || TIPOS_EPA[0],
            nombreCientifico: borrador.nombreCientifico ?? '',
            agenteCausal: borrador.agenteCausal ?? '',
            severidad: borrador.severidad || 'MEDIA',
            incidencia: String(borrador.incidencia ?? 0),
            ultimaDeteccion: aFechaInput(borrador.ultimaDeteccion),
            descripcion: borrador.descripcion ?? '',
            sintomas: borrador.sintomas ?? '',
            manejoYControl: borrador.manejoYControl ?? '',
            temporadas: (borrador.temporadas ?? []).join(', '),
            notasEstacionalidad: borrador.notasEstacionalidad ?? '',
            tags: (borrador.tags ?? []).join(', '),
            fotosSintomas: (borrador.fotosSintomas ?? []).join(', '),
            fotosGenerales: (borrador.fotosGenerales ?? []).join(', '),
          }
        : { ...VACIO },
  );
  const [meses, setMeses] = useState<number[]>(
    () => epa?.mesesProbables ?? borrador?.mesesProbables ?? [],
  );
  const [tiposSeleccionados, setTiposSeleccionados] = useState<number[]>(
    () => tiposVinculadosIds,
  );
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  const cambiar =
    (campo: keyof Formulario) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) => {
      const valor = e.target.value;
      setDatos((d) => ({ ...d, [campo]: valor }));
      setErrores((er) => ({ ...er, [campo]: undefined }));
    };

  const alternarMes = (mes: number) => {
    setMeses((actual) =>
      actual.includes(mes)
        ? actual.filter((m) => m !== mes)
        : [...actual, mes].sort((a, b) => a - b),
    );
  };

  const alternarTipo = (id: number) => {
    setTiposSeleccionados((actual) =>
      actual.includes(id) ? actual.filter((t) => t !== id) : [...actual, id],
    );
  };

  const validar = (): boolean => {
    const er: Errores = {};
    if (!datos.nombre.trim()) er.nombre = 'Este campo es obligatorio.';
    const incidencia = aNumero(datos.incidencia);
    if (incidencia === null) er.incidencia = 'Este campo es obligatorio.';
    else if (Number.isNaN(incidencia))
      er.incidencia = 'Escribe un número válido.';
    else if (incidencia < 0 || incidencia > 100)
      er.incidencia = 'La incidencia debe estar entre 0 y 100.';
    setErrores(er);
    return Object.keys(er).length === 0;
  };

  const guardar = async () => {
    if (!validar()) return;

    const cuerpo: CrearEpaDto = {
      nombre: datos.nombre.trim(),
      tipoEpa: datos.tipoEpa,
      nombreCientifico: datos.nombreCientifico.trim() || null,
      agenteCausal: datos.agenteCausal.trim() || null,
      severidad: datos.severidad || undefined,
      incidencia: aNumero(datos.incidencia) ?? 0,
      ultimaDeteccion: datos.ultimaDeteccion || null,
      cultivosAfectados: aLista(
        tiposCultivosWiki
          .filter((t) => tiposSeleccionados.includes(t.id))
          .map((t) => t.nombre)
          .join(','),
      ),
      descripcion: datos.descripcion.trim() || null,
      sintomas: datos.sintomas.trim() || null,
      manejoYControl: datos.manejoYControl.trim() || null,
      mesesProbables: meses.length ? meses : null,
      temporadas: aLista(datos.temporadas),
      notasEstacionalidad: datos.notasEstacionalidad.trim() || null,
      fotosSintomas: aLista(datos.fotosSintomas),
      fotosGenerales: aLista(datos.fotosGenerales),
      tags: aLista(datos.tags),
    };

    setGuardando(true);
    try {
      await alGuardar(cuerpo, tiposSeleccionados);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      abierto={abierto}
      titulo={editando ? 'Editar registro EPA' : 'Nuevo registro EPA'}
      icono={<BookOpen className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={680}
      pie={
        <>
          <Boton estilo="secundario" onClick={alCerrar}>
            Cancelar
          </Boton>
          <Boton onClick={guardar} disabled={guardando}>
            {guardando
              ? 'Guardando...'
              : editando
                ? 'Guardar cambios'
                : 'Guardar registro'}
          </Boton>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
        <Campo etiqueta="Nombre" requerido error={errores.nombre}>
          <Entrada
            value={datos.nombre}
            onChange={cambiar('nombre')}
            placeholder="Ej: Roya del café"
            error={errores.nombre}
            autoFocus
          />
        </Campo>
        <Campo etiqueta="Tipo" requerido>
          <Seleccion
            value={datos.tipoEpa}
            onChange={cambiar('tipoEpa')}
            opciones={TIPOS_EPA}
          />
        </Campo>
        <Campo etiqueta="Nombre científico">
          <Entrada
            value={datos.nombreCientifico}
            onChange={cambiar('nombreCientifico')}
            placeholder="Ej: Hemileia vastatrix"
          />
        </Campo>
        <Campo etiqueta="Agente causal">
          <Entrada
            value={datos.agenteCausal}
            onChange={cambiar('agenteCausal')}
            placeholder="Ej: Hongo"
          />
        </Campo>
        <Campo etiqueta="Severidad">
          <Seleccion
            value={datos.severidad}
            onChange={cambiar('severidad')}
            opciones={SEVERIDADES_EPA}
          />
        </Campo>
        <Campo
          etiqueta="Incidencia (%)"
          requerido
          error={errores.incidencia}
        >
          <Entrada
            value={datos.incidencia}
            onChange={cambiar('incidencia')}
            inputMode="decimal"
            placeholder="0 - 100"
            error={errores.incidencia}
          />
        </Campo>
        <Campo etiqueta="Última detección">
          <Entrada
            type="date"
            value={datos.ultimaDeteccion}
            onChange={cambiar('ultimaDeteccion')}
          />
        </Campo>
        <Campo etiqueta="Temporadas" ayuda="Separadas por coma.">
          <Entrada
            value={datos.temporadas}
            onChange={cambiar('temporadas')}
            placeholder="Ej: Verano, Invierno"
          />
        </Campo>

        <Campo etiqueta="Meses probables" completo>
          <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {NOMBRES_MES.map((mes, i) => {
              const numeroMes = i + 1;
              const activo = meses.includes(numeroMes);
              return (
                <button
                  key={mes}
                  type="button"
                  onClick={() => alternarMes(numeroMes)}
                  aria-pressed={activo}
                  className={`h-8 rounded-lg border text-[11.5px] font-semibold transition ${
                    activo
                      ? 'border-[#22C55E] bg-[#ECFDF5] text-[#15803D]'
                      : 'border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#F9FAFB]'
                  }`}
                >
                  {mes.slice(0, 3)}
                </button>
              );
            })}
          </div>
        </Campo>

        <Campo
          etiqueta="Tipos de cultivo afectados"
          completo
          ayuda={
            tiposCultivosWiki.length === 0
              ? 'El catálogo de tipos de cultivo está vacío.'
              : undefined
          }
        >
          {tiposCultivosWiki.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tiposCultivosWiki.map((tipo) => {
                const activo = tiposSeleccionados.includes(tipo.id);
                return (
                  <button
                    key={tipo.id}
                    type="button"
                    onClick={() => alternarTipo(tipo.id)}
                    aria-pressed={activo}
                    className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold transition ${
                      activo
                        ? 'border-[#22C55E] bg-[#ECFDF5] text-[#15803D]'
                        : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F9FAFB]'
                    }`}
                  >
                    {tipo.nombre}
                  </button>
                );
              })}
            </div>
          )}
        </Campo>

        <Campo etiqueta="Descripción" completo>
          <AreaTexto
            value={datos.descripcion}
            onChange={cambiar('descripcion')}
            placeholder="Descripción general del problema"
          />
        </Campo>
        <Campo etiqueta="Síntomas" completo>
          <AreaTexto
            value={datos.sintomas}
            onChange={cambiar('sintomas')}
            placeholder="Síntomas visibles en el cultivo"
          />
        </Campo>
        <Campo etiqueta="Manejo y control" completo>
          <AreaTexto
            value={datos.manejoYControl}
            onChange={cambiar('manejoYControl')}
            placeholder="Tratamientos y prácticas recomendadas"
          />
        </Campo>
        <Campo etiqueta="Notas de estacionalidad" completo>
          <AreaTexto
            value={datos.notasEstacionalidad}
            onChange={cambiar('notasEstacionalidad')}
            placeholder="Comportamiento por época del año"
          />
        </Campo>
        <Campo etiqueta="Etiquetas" ayuda="Separadas por coma.">
          <Entrada
            value={datos.tags}
            onChange={cambiar('tags')}
            placeholder="Ej: hongo, hoja, café"
          />
        </Campo>
        <Campo etiqueta="Fotos de síntomas" ayuda="URLs separadas por coma.">
          <Entrada
            value={datos.fotosSintomas}
            onChange={cambiar('fotosSintomas')}
            placeholder="https://..."
          />
        </Campo>
        <Campo etiqueta="Fotos generales" ayuda="URLs separadas por coma." completo>
          <Entrada
            value={datos.fotosGenerales}
            onChange={cambiar('fotosGenerales')}
            placeholder="https://..."
          />
        </Campo>
      </div>
    </Modal>
  );
}
