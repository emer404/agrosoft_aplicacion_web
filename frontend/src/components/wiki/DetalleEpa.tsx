import { Bug } from 'lucide-react';

import type { Epa } from '../../api/wiki_agronomica/wikiAgronomicaTypes';
import { NOMBRES_MES } from '../../api/wiki_agronomica/wikiAgronomicaTypes';
import CuadriculaDatos from '../agro/CuadriculaDatos';
import Modal, { Boton } from '../agro/Modal';
import { fechaCorta } from '../agro/utilidades';

interface Props {
  epa: Epa | null;
  /** Nombres del catálogo vinculados mediante /epas-tipos-cultivo. */
  cultivosVinculados: string[];
  alCerrar: () => void;
}

/** Detalle completo de una EPA: datos, manejo y galería. */
export default function DetalleEpa({ epa, cultivosVinculados, alCerrar }: Props) {
  if (!epa) return null;

  const cultivos = cultivosVinculados.length
    ? cultivosVinculados
    : (epa.cultivosAfectados ?? []);

  const meses = (epa.mesesProbables ?? [])
    .map((m) => NOMBRES_MES[m - 1])
    .filter(Boolean);

  const datos: Array<[string, string | null | undefined]> = [
    ['Nombre', epa.nombre],
    ['Tipo', epa.tipoEpa],
    ['Nombre científico', epa.nombreCientifico],
    ['Agente causal', epa.agenteCausal],
    ['Severidad', epa.severidad],
    ['Incidencia', `${epa.incidencia}%`],
    ['Última detección', fechaCorta(epa.ultimaDeteccion)],
    ['Meses probables', meses.length ? meses.join(', ') : null],
    ['Temporadas', epa.temporadas?.length ? epa.temporadas.join(', ') : null],
    ['Cultivos afectados', cultivos.length ? cultivos.join(', ') : null],
    ['Etiquetas', epa.tags?.length ? epa.tags.join(', ') : null],
  ];

  const fotos = [...(epa.fotosSintomas ?? []), ...(epa.fotosGenerales ?? [])];

  return (
    <Modal
      abierto
      titulo={epa.nombre}
      icono={<Bug className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={640}
      pie={
        <Boton estilo="secundario" onClick={alCerrar}>
          Cerrar
        </Boton>
      }
    >
      <CuadriculaDatos datos={datos} />

      {[
        ['Descripción', epa.descripcion],
        ['Síntomas', epa.sintomas],
        ['Manejo y control', epa.manejoYControl],
        ['Notas de estacionalidad', epa.notasEstacionalidad],
      ].map(([titulo, texto]) =>
        texto ? (
          <section key={titulo} className="mt-4">
            <h4 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#9CA3AF]">
              {titulo}
            </h4>
            <p className="whitespace-pre-line rounded-lg border border-[#F0F1F3] bg-[#F9FAFB] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#374151]">
              {texto}
            </p>
          </section>
        ) : null,
      )}

      {fotos.length > 0 && (
        <section className="mt-4">
          <h4 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#9CA3AF]">
            Fotos
          </h4>
          <div className="flex flex-wrap gap-2">
            {fotos.map((foto, i) => (
              <a
                key={`${foto}-${i}`}
                href={foto}
                target="_blank"
                rel="noreferrer"
                className="text-[12px] font-semibold text-[#15803D] underline"
              >
                Imagen {i + 1}
              </a>
            ))}
          </div>
        </section>
      )}
    </Modal>
  );
}
