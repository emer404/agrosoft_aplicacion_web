import { Sprout } from 'lucide-react';

import type { Cultivo } from '../../api/cultivos/cultivosTypes';
import CuadriculaDatos from '../agro/CuadriculaDatos';
import Modal, { Boton } from '../agro/Modal';
import { fechaCorta, numero } from '../agro/utilidades';

interface Props {
  cultivo: Cultivo | null;
  alCerrar: () => void;
}

/** Ventana de detalle: cuadrícula de dos columnas como en escritorio. */
export default function DetalleCultivo({ cultivo, alCerrar }: Props) {
  if (!cultivo) return null;

  /** Un lote eliminado se sigue mostrando, marcado, para conservar el historial. */
  const conEstado = (
    nombre: string | null,
    eliminado: boolean,
    respaldo: string,
  ) => {
    const texto = nombre || respaldo;
    return eliminado ? `${texto} (eliminado)` : texto;
  };

  const datos: Array<[string, string | null | undefined]> = [
    ['Nombre', cultivo.nombreCultivo],
    ['Tipo', cultivo.tipoCultivo],
    ['Variedad', cultivo.variedad],
    ['Estado', cultivo.estado],
    [
      'Lote',
      conEstado(
        cultivo.loteNombre,
        cultivo.loteEliminado,
        `Lote ${cultivo.loteId}`,
      ),
    ],
    [
      'Sublote',
      cultivo.subloteId === null
        ? null
        : conEstado(
            cultivo.subloteNombre,
            cultivo.subloteEliminado,
            `Sublote ${cultivo.subloteId}`,
          ),
    ],
    [
      'Área sembrada',
      cultivo.areaSembrada !== null && cultivo.areaSembrada !== undefined
        ? `${numero(cultivo.areaSembrada)} ha`
        : null,
    ],
    [
      'Cantidad sembrada',
      cultivo.cantidadSembrada !== null && cultivo.cantidadSembrada !== undefined
        ? numero(cultivo.cantidadSembrada)
        : null,
    ],
    ['Fecha de siembra', fechaCorta(cultivo.fechaSiembra)],
    ['Cosecha estimada', fechaCorta(cultivo.fechaFinalizacion)],
    ['Responsable', cultivo.responsable],
    ['Observaciones', cultivo.descripcion],
  ];

  return (
    <Modal
      abierto
      titulo={cultivo.nombreCultivo}
      icono={<Sprout className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={620}
      pie={
        <Boton estilo="secundario" onClick={alCerrar}>
          Cerrar
        </Boton>
      }
    >
      <CuadriculaDatos datos={datos} />
    </Modal>
  );
}
