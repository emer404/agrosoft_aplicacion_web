import { useState } from 'react';
import { Ban } from 'lucide-react';

import type { VentaPerrito } from '../../api/perritos/perritosTypes';
import { AreaTexto, Campo } from '../agro/Campo';
import Modal, { Boton } from '../agro/Modal';
import { precioCop } from './utilidades';

interface Props {
  venta: VentaPerrito;
  alCerrar: () => void;
  alAnular: (motivo: string) => Promise<void>;
}

/** Confirmación para anular una venta, con motivo obligatorio. */
export default function AnularVenta({ venta, alCerrar, alAnular }: Props) {
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errorServidor, setErrorServidor] = useState('');

  const anular = async () => {
    if (!motivo.trim()) {
      setError('Escribe el motivo de la anulación.');
      return;
    }
    setGuardando(true);
    setErrorServidor('');
    try {
      await alAnular(motivo.trim());
    } catch (e) {
      setErrorServidor(e instanceof Error ? e.message : 'Ocurrió un error.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      abierto
      titulo="Anular venta"
      icono={<Ban className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={460}
      pie={
        <>
          <Boton estilo="secundario" onClick={alCerrar}>
            Cancelar
          </Boton>
          <Boton estilo="peligro" onClick={anular} disabled={guardando}>
            {guardando ? 'Anulando...' : 'Anular venta'}
          </Boton>
        </>
      }
    >
      {errorServidor && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {errorServidor}
        </div>
      )}

      <p className="text-[13.5px] text-[#374151]">
        Se anulará la venta de{' '}
        <strong>{venta.perrito?.nombre ?? `perrito ${venta.perritoId}`}</strong> a{' '}
        <strong>{venta.comprador.nombre}</strong> por{' '}
        {precioCop(venta.precioVenta)}. El perrito volverá a estar disponible.
      </p>
      <div className="mt-4">
        <Campo etiqueta="Motivo" requerido error={error}>
          <AreaTexto
            value={motivo}
            onChange={(e) => {
              setMotivo(e.target.value);
              setError('');
            }}
            placeholder="Ej: devolución del comprador"
            maxLength={300}
            error={error}
            autoFocus
          />
        </Campo>
      </div>
    </Modal>
  );
}
