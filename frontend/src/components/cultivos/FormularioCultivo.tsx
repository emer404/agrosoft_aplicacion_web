import { useMemo, useState } from 'react';
import { Sprout } from 'lucide-react';

import type {
  CrearCultivoDto,
  Cultivo,
} from '../../api/cultivos/cultivosTypes';
import { ESTADOS_CULTIVO } from '../../api/cultivos/cultivosTypes';
import type { Lote } from '../../api/lotes/lotesTypes';
import type { Sublote } from '../../api/sublotes/sublotesTypes';
import { AreaTexto, Campo, Entrada, Seleccion } from '../agro/Campo';
import Modal, { Boton } from '../agro/Modal';
import { aFechaInput, aNumero } from '../agro/utilidades';

const VACIO = {
  nombreCultivo: '',
  tipoCultivo: '',
  variedad: '',
  loteId: '',
  subloteId: '',
  areaSembrada: '',
  fechaSiembra: '',
  fechaFinalizacion: '',
  cantidadSembrada: '',
  responsable: '',
  estado: 'Sembrado',
  descripcion: '',
};

type Formulario = typeof VACIO;
type Errores = Partial<Record<keyof Formulario, string>>;

interface Props {
  abierto: boolean;
  cultivo: Cultivo | null;
  lotes: Lote[];
  sublotes: Sublote[];
  responsables: string[];
  alCerrar: () => void;
  alGuardar: (cuerpo: CrearCultivoDto) => Promise<void>;
}

/** "Nuevo cultivo" / "Editar cultivo": mismos campos y orden que en escritorio. */
export default function FormularioCultivo({
  abierto,
  cultivo,
  lotes,
  sublotes,
  responsables,
  alCerrar,
  alGuardar,
}: Props) {
  const editando = Boolean(cultivo?.id);

  const [datos, setDatos] = useState<Formulario>(() =>
    cultivo
      ? {
          nombreCultivo: cultivo.nombreCultivo ?? '',
          tipoCultivo: cultivo.tipoCultivo ?? '',
          variedad: cultivo.variedad ?? '',
          loteId: cultivo.loteId ? String(cultivo.loteId) : '',
          subloteId: cultivo.subloteId ? String(cultivo.subloteId) : '',
          areaSembrada:
            cultivo.areaSembrada !== null && cultivo.areaSembrada !== undefined
              ? String(cultivo.areaSembrada)
              : '',
          fechaSiembra: aFechaInput(cultivo.fechaSiembra),
          fechaFinalizacion: aFechaInput(cultivo.fechaFinalizacion),
          cantidadSembrada:
            cultivo.cantidadSembrada !== null &&
            cultivo.cantidadSembrada !== undefined
              ? String(cultivo.cantidadSembrada)
              : '',
          responsable: cultivo.responsable ?? '',
          estado: cultivo.estado || 'Sembrado',
          descripcion: cultivo.descripcion ?? '',
        }
      : { ...VACIO, loteId: lotes[0] ? String(lotes[0].id) : '' },
  );
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  // Solo se muestran los sublotes del lote elegido
  const sublotesDelLote = useMemo(
    () => sublotes.filter((s) => String(s.loteId) === String(datos.loteId)),
    [sublotes, datos.loteId],
  );

  const cambiar =
    (campo: keyof Formulario) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const valor = e.target.value;
      setDatos((d) => ({
        ...d,
        [campo]: valor,
        ...(campo === 'loteId' ? { subloteId: '' } : {}),
      }));
      setErrores((er) => ({ ...er, [campo]: undefined }));
    };

  const validar = (): boolean => {
    const er: Errores = {};
    if (!datos.nombreCultivo.trim())
      er.nombreCultivo = 'Este campo es obligatorio.';
    if (!datos.tipoCultivo.trim())
      er.tipoCultivo = 'Este campo es obligatorio.';
    if (!datos.loteId) er.loteId = 'Este campo es obligatorio.';
    const area = aNumero(datos.areaSembrada);
    if (area === null) er.areaSembrada = 'Este campo es obligatorio.';
    else if (Number.isNaN(area)) er.areaSembrada = 'Escribe un número válido.';
    else if (area < 0) er.areaSembrada = 'El valor no puede ser negativo.';
    const cantidad = aNumero(datos.cantidadSembrada);
    if (Number.isNaN(cantidad))
      er.cantidadSembrada = 'Escribe un número válido.';
    else if (cantidad !== null && cantidad < 0)
      er.cantidadSembrada = 'El valor no puede ser negativo.';
    if (
      datos.fechaSiembra &&
      datos.fechaFinalizacion &&
      datos.fechaFinalizacion < datos.fechaSiembra
    )
      er.fechaFinalizacion =
        'La fecha de cosecha no puede ser anterior a la siembra.';
    setErrores(er);
    return Object.keys(er).length === 0;
  };

  const guardar = async () => {
    if (!validar()) return;
    setGuardando(true);
    const cuerpo: CrearCultivoDto = {
      nombreCultivo: datos.nombreCultivo.trim(),
      tipoCultivo: datos.tipoCultivo.trim(),
      variedad: datos.variedad.trim(),
      loteId: Number(datos.loteId),
      subloteId: datos.subloteId ? Number(datos.subloteId) : null,
      areaSembrada: aNumero(datos.areaSembrada),
      fechaSiembra: datos.fechaSiembra || null,
      fechaFinalizacion: datos.fechaFinalizacion || null,
      cantidadSembrada: aNumero(datos.cantidadSembrada),
      responsable: datos.responsable.trim(),
      estado: datos.estado,
      descripcion: datos.descripcion.trim(),
    };
    try {
      await alGuardar(cuerpo);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      abierto={abierto}
      titulo={editando ? 'Editar cultivo' : 'Nuevo cultivo'}
      icono={<Sprout className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={560}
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
                : 'Guardar cultivo'}
          </Boton>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
        <Campo
          etiqueta="Nombre del cultivo"
          requerido
          error={errores.nombreCultivo}
        >
          <Entrada
            value={datos.nombreCultivo}
            onChange={cambiar('nombreCultivo')}
            placeholder="Ej: Café Arábica"
            error={errores.nombreCultivo}
            autoFocus
          />
        </Campo>
        <Campo etiqueta="Tipo" requerido error={errores.tipoCultivo}>
          <Entrada
            value={datos.tipoCultivo}
            onChange={cambiar('tipoCultivo')}
            placeholder="Ej: Café"
            error={errores.tipoCultivo}
          />
        </Campo>
        <Campo etiqueta="Variedad">
          <Entrada
            value={datos.variedad}
            onChange={cambiar('variedad')}
            placeholder="Ej: Caturra"
          />
        </Campo>
        <Campo etiqueta="Lote" requerido error={errores.loteId}>
          <Seleccion
            value={datos.loteId}
            onChange={cambiar('loteId')}
            error={errores.loteId}
            vacio="Selecciona..."
            opciones={lotes.map((l) => ({
              valor: String(l.id),
              texto: l.nombre,
            }))}
          />
        </Campo>
        <Campo
          etiqueta="Sublote"
          ayuda={
            datos.loteId && sublotesDelLote.length === 0
              ? 'Este lote no tiene sublotes.'
              : ''
          }
        >
          <Seleccion
            value={datos.subloteId}
            onChange={cambiar('subloteId')}
            vacio="Sin sublote"
            opciones={sublotesDelLote.map((s) => ({
              valor: String(s.id),
              texto: s.nombre,
            }))}
          />
        </Campo>
        <Campo
          etiqueta="Área sembrada"
          requerido
          error={errores.areaSembrada}
        >
          <Entrada
            value={datos.areaSembrada}
            onChange={cambiar('areaSembrada')}
            placeholder="0.0 ha"
            inputMode="decimal"
            error={errores.areaSembrada}
          />
        </Campo>
        <Campo etiqueta="Fecha de siembra">
          <Entrada
            type="date"
            value={datos.fechaSiembra}
            onChange={cambiar('fechaSiembra')}
          />
        </Campo>
        <Campo
          etiqueta="Fecha estimada de cosecha"
          error={errores.fechaFinalizacion}
        >
          <Entrada
            type="date"
            value={datos.fechaFinalizacion}
            onChange={cambiar('fechaFinalizacion')}
            error={errores.fechaFinalizacion}
          />
        </Campo>
        <Campo etiqueta="Cantidad sembrada" error={errores.cantidadSembrada}>
          <Entrada
            value={datos.cantidadSembrada}
            onChange={cambiar('cantidadSembrada')}
            placeholder="0"
            inputMode="decimal"
            error={errores.cantidadSembrada}
          />
        </Campo>
        <Campo etiqueta="Responsable">
          <Entrada
            value={datos.responsable}
            onChange={cambiar('responsable')}
            placeholder="Selecciona o escribe..."
            list="lista-responsables"
          />
          <datalist id="lista-responsables">
            {responsables.map((r) => (
              <option key={r} value={r} />
            ))}
          </datalist>
        </Campo>
        <Campo etiqueta="Estado" requerido completo>
          <Seleccion
            value={datos.estado}
            onChange={cambiar('estado')}
            opciones={ESTADOS_CULTIVO}
          />
        </Campo>
        <Campo etiqueta="Observaciones" completo>
          <AreaTexto
            value={datos.descripcion}
            onChange={cambiar('descripcion')}
            placeholder="Notas adicionales sobre el cultivo"
          />
        </Campo>
      </div>
    </Modal>
  );
}
