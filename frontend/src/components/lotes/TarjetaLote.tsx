import {
  ChevronDown,
  ChevronRight,
  Eye,
  Layers,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';

import type { Lote } from '../../api/lotes/lotesTypes';
import type { Sublote } from '../../api/sublotes/sublotesTypes';
import Insignia from '../agro/Insignia';
import { Boton } from '../agro/Modal';
import TablaSublotes from './TablaSublotes';
import { hectareas } from './constantes';

interface Props {
  lote: Lote;
  sublotes: Sublote[];
  expandida: boolean;
  alAlternar: () => void;
  alVer: () => void;
  alEditar: () => void;
  alEliminar: () => void;
  alAgregarSublote: () => void;
  alEditarSublote: (sublote: Sublote) => void;
  alEliminarSublote: (sublote: Sublote) => void;
}

/**
 * Tarjeta de un lote, igual a la de escritorio: colapsada (2 columnas) o
 * expandida (ancho completo) con la tabla de sublotes.
 */
export default function TarjetaLote({
  lote,
  sublotes,
  expandida,
  alAlternar,
  alVer,
  alEditar,
  alEliminar,
  alAgregarSublote,
  alEditarSublote,
  alEliminarSublote,
}: Props) {
  return (
    <article
      className={`rounded-xl border border-[#E5E7EB] bg-white shadow-sm ${
        expandida ? 'lg:col-span-2' : ''
      }`}
    >
      <div className="p-[18px]">
        {/* Encabezado */}
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={alAlternar}
            className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#F9FAFB]"
            title={expandida ? 'Ocultar sublotes' : 'Ver sublotes'}
          >
            {expandida ? (
              <ChevronDown className="h-[13px] w-[13px]" />
            ) : (
              <ChevronRight className="h-[13px] w-[13px]" />
            )}
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <h3 className="truncate text-[15px] font-bold text-[#111827]">
                {lote.nombre}
              </h3>
              {expandida && <Insignia texto={lote.estado} />}
            </div>
            <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-[#6B7280]">
              <span className="text-[#9CA3AF]">
                <MapPin className="h-[11px] w-[11px]" />
              </span>
              {lote.ubicacion || 'Sin ubicación'}
            </p>
          </div>
          {!expandida && <Insignia texto={lote.estado} />}
        </div>

        {/* Franja de métricas: ÁREA / SUBLOTES / RESPONSABLE */}
        <div
          className={`mt-4 grid grid-cols-3 ${
            expandida ? 'gap-3' : 'rounded-lg bg-[#F9FAFB]'
          }`}
        >
          {[
            ['Área', hectareas(lote.areaHa)],
            ['Sublotes', String(sublotes.length)],
            ['Responsable', lote.responsable || '—'],
          ].map(([etiqueta, valor]) => (
            <div
              key={etiqueta}
              className={`px-3.5 py-3 ${
                expandida ? 'rounded-lg bg-[#F9FAFB]' : ''
              }`}
            >
              <p className="text-[10px] font-bold uppercase tracking-wide text-[#9CA3AF]">
                {etiqueta}
              </p>
              <p className="mt-1 truncate text-[14px] font-bold text-[#111827]">
                {valor}
              </p>
            </div>
          ))}
        </div>

        {/* Botones */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <BotonPequeno onClick={alVer}>
            <Eye className="h-3 w-3" /> Ver
          </BotonPequeno>
          <BotonPequeno onClick={alEditar}>
            <Pencil className="h-3 w-3" /> Editar
          </BotonPequeno>
          <button
            type="button"
            title="Eliminar"
            onClick={alEliminar}
            className="flex h-[30px] w-[30px] items-center justify-center rounded-lg bg-[#EF4444] text-white hover:bg-[#DC2626]"
          >
            <Trash2 className="h-[13px] w-[13px]" />
          </button>
          <Boton
            estilo="contornoVerde"
            className="ml-auto h-[30px] px-3 text-[12px]"
            onClick={alAlternar}
          >
            <Layers className="h-3 w-3" />
            {expandida
              ? 'Ocultar sublotes'
              : `Ver sublotes (${sublotes.length})`}
          </Boton>
        </div>
      </div>

      {/* Sublotes (solo expandida) */}
      {expandida && (
        <div className="border-t border-[#F0F1F3] p-[18px]">
          <div className="mb-3 flex items-center gap-2">
            <span className="text-[#16A34A]">
              <Layers className="h-[15px] w-[15px]" />
            </span>
            <h4 className="flex-1 text-[14px] font-bold text-[#0B291A]">
              Sublotes de {lote.nombre}
            </h4>
            <Boton
              className="h-[30px] px-3 text-[12px]"
              onClick={alAgregarSublote}
            >
              <Plus className="h-3 w-3" /> Agregar sublote
            </Boton>
          </div>
          <TablaSublotes
            sublotes={sublotes}
            alEditar={alEditarSublote}
            alEliminar={alEliminarSublote}
          />
        </div>
      )}
    </article>
  );
}

interface BotonPequenoProps {
  children: React.ReactNode;
  onClick: () => void;
}

function BotonPequeno({ children, onClick }: BotonPequenoProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-[12px] text-[#111827] hover:bg-[#F9FAFB]"
    >
      {children}
    </button>
  );
}
