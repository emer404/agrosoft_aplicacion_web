import { Map } from 'lucide-react';

import type { Lote } from '../../api/lotes/lotesTypes';
import type { Sublote } from '../../api/sublotes/sublotesTypes';
import CuadriculaDatos from '../agro/CuadriculaDatos';
import Modal, { Boton } from '../agro/Modal';
import { hectareas } from './constantes';
import TablaSublotes from './TablaSublotes';

interface Props {
  lote: Lote | null;
  sublotes: Sublote[];
  alCerrar: () => void;
}

/** Detalle del lote: datos en cuadrícula y la tabla de sublotes (igual que escritorio). */
export default function DetallesLote({ lote, sublotes, alCerrar }: Props) {
  if (!lote) return null;

  return (
    <Modal
      abierto
      titulo={lote.nombre}
      icono={<Map className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={680}
      pie={
        <Boton estilo="secundario" onClick={alCerrar}>
          Cerrar
        </Boton>
      }
    >
      <CuadriculaDatos
        datos={[
          ['Nombre', lote.nombre],
          ['Ubicación', lote.ubicacion],
          ['Área', hectareas(lote.areaHa)],
          ['Estado', lote.estado],
          ['Responsable', lote.responsable],
          ['Nº sublotes', String(sublotes.length)],
        ]}
      />
      <h4 className="mb-2 mt-5 text-[14px] font-bold text-[#0B291A]">
        Sublotes
      </h4>
      <div className="rounded-lg border border-[#E5E7EB]">
        <TablaSublotes sublotes={sublotes} />
      </div>
    </Modal>
  );
}
