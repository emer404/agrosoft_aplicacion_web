import { Trash2 } from 'lucide-react';
import Modal, { Boton } from './Modal';

interface Props {
  abierto: boolean;
  titulo: string;
  pregunta: string;
  nombre?: string | null;
  alCancelar: () => void;
  alConfirmar: () => void;
  cargando?: boolean;
}

/** Confirmación igual a la de escritorio: pregunta, nombre y aviso de irreversible. */
export default function ConfirmarEliminar({
  abierto,
  titulo,
  pregunta,
  nombre,
  alCancelar,
  alConfirmar,
  cargando,
}: Props) {
  return (
    <Modal
      abierto={abierto}
      titulo={titulo}
      alCerrar={alCancelar}
      ancho={440}
      pie={
        <>
          <Boton estilo="secundario" onClick={alCancelar}>
            Cancelar
          </Boton>
          <Boton estilo="peligro" onClick={alConfirmar} disabled={cargando}>
            <Trash2 className="h-[14px] w-[14px]" />
            {cargando ? 'Eliminando...' : 'Eliminar'}
          </Boton>
        </>
      }
    >
      <p className="text-[13.5px] text-[#374151]">{pregunta}</p>
      {nombre && (
        <p className="mt-2 text-[14px] font-bold text-[#111827]">{nombre}</p>
      )}
      <p className="mt-2 text-[12px] text-[#6B7280]">
        Esta acción no se puede deshacer.
      </p>
    </Modal>
  );
}
