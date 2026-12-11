import { useState } from 'react';
import { Radio } from 'lucide-react';

import { Campo, Entrada, Seleccion } from '../agro/Campo';
import Modal, { Boton } from '../agro/Modal';
import { aNumero } from '../agro/utilidades';
import {
  ESTADOS_SENSOR,
  type EstadoSensor,
  type Sensor,
  type TipoSensor,
} from '../../pages/iot/iotDatos';

const VACIOS = {
  codigo: '',
  nombre: '',
  tipoId: '',
  ubicacion: '',
  estado: 'Activo' as EstadoSensor,
  bateria: '100',
  rangoMin: '',
  rangoMax: '',
};

type Formulario = typeof VACIOS;
type Errores = Partial<Record<keyof Formulario, string>>;

interface Props {
  abierto: boolean;
  sensor: Sensor | null;
  tipos: TipoSensor[];
  ubicaciones: string[];
  alCerrar: () => void;
  alGuardar: (datos: Omit<Sensor, 'id'>, id?: string) => void;
}

/** "Agregar sensor" / "Editar sensor": nodo, tipo, ubicación y rango. */
export default function FormularioSensor({
  abierto,
  sensor,
  tipos,
  ubicaciones,
  alCerrar,
  alGuardar,
}: Props) {
  const editando = Boolean(sensor);

  const [datos, setDatos] = useState<Formulario>(() =>
    sensor
      ? {
          codigo: sensor.codigo,
          nombre: sensor.nombre,
          tipoId: sensor.tipoId,
          ubicacion: sensor.ubicacion,
          estado: sensor.estado,
          bateria: String(sensor.bateria),
          rangoMin: String(sensor.rangoMin),
          rangoMax: String(sensor.rangoMax),
        }
      : {
          ...VACIOS,
          tipoId: tipos[0]?.id ?? '',
          rangoMin: tipos[0] ? String(tipos[0].minimo) : '',
          rangoMax: tipos[0] ? String(tipos[0].maximo) : '',
        },
  );
  const [errores, setErrores] = useState<Errores>({});

  const cambiar =
    (campo: keyof Formulario) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const valor = e.target.value;
      setDatos((d) => {
        if (campo !== 'tipoId') return { ...d, [campo]: valor };

        // Al cambiar de tipo se proponen sus valores de referencia.
        const tipo = tipos.find((t) => t.id === valor);
        return {
          ...d,
          tipoId: valor,
          rangoMin: tipo ? String(tipo.minimo) : d.rangoMin,
          rangoMax: tipo ? String(tipo.maximo) : d.rangoMax,
        };
      });
      setErrores((er) => ({ ...er, [campo]: undefined }));
    };

  const validar = (): boolean => {
    const er: Errores = {};
    if (!datos.codigo.trim()) er.codigo = 'Este campo es obligatorio.';
    if (!datos.nombre.trim()) er.nombre = 'Este campo es obligatorio.';
    if (!datos.tipoId) er.tipoId = 'Selecciona un tipo de sensor.';
    if (!datos.ubicacion.trim()) er.ubicacion = 'Este campo es obligatorio.';

    const bateria = aNumero(datos.bateria);
    if (bateria === null) er.bateria = 'Este campo es obligatorio.';
    else if (Number.isNaN(bateria)) er.bateria = 'Escribe un número válido.';
    else if (bateria < 0 || bateria > 100)
      er.bateria = 'Debe estar entre 0 y 100.';

    const minimo = aNumero(datos.rangoMin);
    const maximo = aNumero(datos.rangoMax);

    if (minimo === null) er.rangoMin = 'Este campo es obligatorio.';
    else if (Number.isNaN(minimo)) er.rangoMin = 'Escribe un número válido.';

    if (maximo === null) er.rangoMax = 'Este campo es obligatorio.';
    else if (Number.isNaN(maximo)) er.rangoMax = 'Escribe un número válido.';

    if (
      minimo !== null &&
      maximo !== null &&
      !Number.isNaN(minimo) &&
      !Number.isNaN(maximo) &&
      minimo >= maximo
    ) {
      er.rangoMax = 'El máximo debe ser mayor que el mínimo.';
    }

    setErrores(er);
    return Object.keys(er).length === 0;
  };

  const guardar = () => {
    if (!validar()) return;
    alGuardar(
      {
        codigo: datos.codigo.trim(),
        nombre: datos.nombre.trim(),
        tipoId: datos.tipoId,
        ubicacion: datos.ubicacion.trim(),
        estado: datos.estado,
        bateria: aNumero(datos.bateria) as number,
        rangoMin: aNumero(datos.rangoMin) as number,
        rangoMax: aNumero(datos.rangoMax) as number,
        // Un sensor nuevo todavía no ha transmitido; al editar se conserva.
        valorActual: sensor?.valorActual ?? null,
        actualizado: sensor?.actualizado ?? 'sin lecturas',
        nota: sensor?.nota,
      },
      sensor?.id,
    );
  };

  return (
    <Modal
      abierto={abierto}
      titulo={editando ? 'Editar sensor' : 'Agregar sensor'}
      icono={<Radio className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={580}
      pie={
        <>
          <Boton estilo="secundario" onClick={alCerrar}>
            Cancelar
          </Boton>
          <Boton onClick={guardar}>
            {editando ? 'Guardar cambios' : 'Agregar sensor'}
          </Boton>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
        <Campo etiqueta="Código del nodo" requerido error={errores.codigo}>
          <Entrada
            value={datos.codigo}
            onChange={cambiar('codigo')}
            placeholder="Ej: TEMP-003"
            error={errores.codigo}
            autoFocus
          />
        </Campo>
        <Campo etiqueta="Nombre del sensor" requerido error={errores.nombre}>
          <Entrada
            value={datos.nombre}
            onChange={cambiar('nombre')}
            placeholder="Ej: Temperatura Lote Norte"
            error={errores.nombre}
          />
        </Campo>
        <Campo etiqueta="Tipo de sensor" requerido error={errores.tipoId}>
          <Seleccion
            value={datos.tipoId}
            onChange={cambiar('tipoId')}
            error={errores.tipoId}
            vacio="Selecciona..."
            opciones={tipos.map((t) => ({ valor: t.id, texto: t.nombre }))}
          />
        </Campo>
        <Campo etiqueta="Estado" requerido>
          <Seleccion
            value={datos.estado}
            onChange={cambiar('estado')}
            opciones={ESTADOS_SENSOR}
          />
        </Campo>
        <Campo etiqueta="Ubicación" requerido error={errores.ubicacion} completo>
          <Entrada
            value={datos.ubicacion}
            onChange={cambiar('ubicacion')}
            placeholder="Lote o punto de la finca"
            list="lista-ubicaciones-iot"
            error={errores.ubicacion}
          />
          <datalist id="lista-ubicaciones-iot">
            {ubicaciones.map((u) => (
              <option key={u} value={u} />
            ))}
          </datalist>
        </Campo>
        <Campo etiqueta="Rango mínimo" requerido error={errores.rangoMin}>
          <Entrada
            value={datos.rangoMin}
            onChange={cambiar('rangoMin')}
            placeholder="Ej: 35"
            inputMode="decimal"
            error={errores.rangoMin}
          />
        </Campo>
        <Campo etiqueta="Rango máximo" requerido error={errores.rangoMax}>
          <Entrada
            value={datos.rangoMax}
            onChange={cambiar('rangoMax')}
            placeholder="Ej: 80"
            inputMode="decimal"
            error={errores.rangoMax}
          />
        </Campo>
        <Campo etiqueta="Batería (%)" requerido error={errores.bateria} completo>
          <Entrada
            type="number"
            min="0"
            max="100"
            value={datos.bateria}
            onChange={cambiar('bateria')}
            error={errores.bateria}
          />
        </Campo>
      </div>
    </Modal>
  );
}
