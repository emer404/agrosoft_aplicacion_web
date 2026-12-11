import { useState } from 'react';
import { PawPrint } from 'lucide-react';

import {
  ESTADOS_PERRITO_EDITABLES,
  SEXOS_PERRITO,
  type GuardarPerritoDto,
  type Perrito,
} from '../../api/perritos/perritosTypes';
import { AreaTexto, Campo, Entrada, Seleccion } from '../agro/Campo';
import Modal, { Boton } from '../agro/Modal';
import { aNumero } from '../agro/utilidades';
import { hoyColombia } from './utilidades';

interface Props {
  perrito: Perrito | null;
  alCerrar: () => void;
  alGuardar: (cuerpo: GuardarPerritoDto) => Promise<void>;
}

interface Formulario {
  nombre: string;
  raza: string;
  sexo: string;
  fechaNacimiento: string;
  color: string;
  pesoKg: string;
  precio: string;
  microchip: string;
  estado: string;
  descripcion: string;
  vacunado: boolean;
  desparasitado: boolean;
}

type Errores = Partial<Record<keyof Formulario, string>>;

const OBLIGATORIO = 'Este campo es obligatorio.';

/** "Registrar perrito" / "Editar perrito". */
export default function FormularioPerrito({ perrito, alCerrar, alGuardar }: Props) {
  const editando = Boolean(perrito);
  const vendido = perrito?.estado === 'Vendido';
  const hoy = hoyColombia();

  const [datos, setDatos] = useState<Formulario>(() => ({
    nombre: perrito?.nombre ?? '',
    raza: perrito?.raza ?? '',
    sexo: perrito?.sexo ?? '',
    fechaNacimiento: perrito?.fechaNacimiento ?? '',
    color: perrito?.color ?? '',
    pesoKg: perrito?.pesoKg != null ? String(perrito.pesoKg) : '',
    precio: perrito ? String(perrito.precio) : '',
    microchip: perrito?.microchip ?? '',
    estado: perrito?.estado ?? 'Disponible',
    descripcion: perrito?.descripcion ?? '',
    vacunado: perrito?.vacunado ?? false,
    desparasitado: perrito?.desparasitado ?? false,
  }));
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const [errorServidor, setErrorServidor] = useState('');

  const cambiar =
    (campo: keyof Formulario) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) => {
      const valor =
        e.target instanceof HTMLInputElement && e.target.type === 'checkbox'
          ? e.target.checked
          : e.target.value;
      setDatos((d) => ({ ...d, [campo]: valor }));
      setErrores((er) => ({ ...er, [campo]: undefined }));
    };

  const guardar = async () => {
    const er: Errores = {};
    if (!datos.nombre.trim()) er.nombre = OBLIGATORIO;
    if (!datos.raza.trim()) er.raza = OBLIGATORIO;
    if (!datos.sexo) er.sexo = OBLIGATORIO;
    if (!datos.fechaNacimiento) er.fechaNacimiento = OBLIGATORIO;
    else if (datos.fechaNacimiento > hoy)
      er.fechaNacimiento = 'No puede ser posterior a hoy.';

    // Acepta "850000", "850.000" (miles con punto) y "850000,50".
    const textoPrecio = datos.precio.replace(/[\s$]/g, '');
    const precio = aNumero(
      /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(textoPrecio)
        ? textoPrecio.replace(/\./g, '')
        : textoPrecio,
    );
    if (precio === null) er.precio = OBLIGATORIO;
    else if (Number.isNaN(precio)) er.precio = 'Escribe un número válido.';
    else if (precio < 0) er.precio = 'El precio no puede ser negativo.';

    const peso = aNumero(datos.pesoKg);
    if (peso !== null && (Number.isNaN(peso) || peso <= 0 || peso > 150))
      er.pesoKg = 'Escribe un peso entre 0,01 y 150 kg.';

    const microchip = datos.microchip.trim();
    if (microchip && !/^\d{15}$/.test(microchip))
      er.microchip = 'Debe tener exactamente 15 dígitos.';

    setErrores(er);
    if (Object.keys(er).length > 0) return;

    const cuerpo: GuardarPerritoDto = {
      nombre: datos.nombre.trim(),
      raza: datos.raza.trim(),
      sexo: datos.sexo as GuardarPerritoDto['sexo'],
      fechaNacimiento: datos.fechaNacimiento,
      precio: Math.round((precio as number) * 100) / 100,
      vacunado: datos.vacunado,
      desparasitado: datos.desparasitado,
    };
    if (datos.color.trim()) cuerpo.color = datos.color.trim();
    if (peso !== null) cuerpo.pesoKg = Math.round(peso * 100) / 100;
    if (microchip) cuerpo.microchip = microchip;
    if (datos.descripcion.trim()) cuerpo.descripcion = datos.descripcion.trim();
    // El estado de un vendido solo cambia anulando la venta.
    if (!vendido) cuerpo.estado = datos.estado as GuardarPerritoDto['estado'];

    setGuardando(true);
    setErrorServidor('');
    try {
      await alGuardar(cuerpo);
    } catch (e) {
      setErrorServidor(e instanceof Error ? e.message : 'Ocurrió un error.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      abierto
      titulo={editando ? 'Editar perrito' : 'Registrar perrito'}
      icono={<PawPrint className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={600}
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
                : 'Registrar perrito'}
          </Boton>
        </>
      }
    >
      {errorServidor && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {errorServidor}
        </div>
      )}

      <div className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
        <Campo etiqueta="Nombre" requerido error={errores.nombre}>
          <Entrada
            value={datos.nombre}
            onChange={cambiar('nombre')}
            placeholder="Ej: Rocky"
            maxLength={80}
            error={errores.nombre}
            autoFocus
          />
        </Campo>
        <Campo etiqueta="Raza" requerido error={errores.raza}>
          <Entrada
            value={datos.raza}
            onChange={cambiar('raza')}
            placeholder="Ej: Labrador"
            maxLength={80}
            error={errores.raza}
          />
        </Campo>
        <Campo etiqueta="Sexo" requerido error={errores.sexo}>
          <Seleccion
            value={datos.sexo}
            onChange={cambiar('sexo')}
            opciones={SEXOS_PERRITO}
            vacio="Selecciona..."
            error={errores.sexo}
          />
        </Campo>
        <Campo
          etiqueta="Fecha de nacimiento"
          requerido
          error={errores.fechaNacimiento}
        >
          <Entrada
            type="date"
            value={datos.fechaNacimiento}
            onChange={cambiar('fechaNacimiento')}
            max={hoy}
            error={errores.fechaNacimiento}
          />
        </Campo>
        <Campo
          etiqueta="Precio (COP)"
          requerido
          error={errores.precio}
          ayuda="Sin puntos ni signos, ej: 850000"
        >
          <Entrada
            value={datos.precio}
            onChange={cambiar('precio')}
            placeholder="850000"
            inputMode="decimal"
            error={errores.precio}
          />
        </Campo>
        <Campo etiqueta="Estado" ayuda={vendido ? 'Para cambiarlo, anula la venta.' : undefined}>
          {vendido ? (
            <Entrada value="Vendido" disabled />
          ) : (
            <Seleccion
              value={datos.estado}
              onChange={cambiar('estado')}
              opciones={ESTADOS_PERRITO_EDITABLES}
            />
          )}
        </Campo>
        <Campo etiqueta="Color">
          <Entrada
            value={datos.color}
            onChange={cambiar('color')}
            placeholder="Ej: Dorado"
            maxLength={60}
          />
        </Campo>
        <Campo etiqueta="Peso (kg)" error={errores.pesoKg}>
          <Entrada
            value={datos.pesoKg}
            onChange={cambiar('pesoKg')}
            placeholder="Ej: 6,5"
            inputMode="decimal"
            error={errores.pesoKg}
          />
        </Campo>
        <Campo etiqueta="Microchip" error={errores.microchip} ayuda="15 dígitos (opcional)">
          <Entrada
            value={datos.microchip}
            onChange={cambiar('microchip')}
            placeholder="900000000000000"
            inputMode="numeric"
            maxLength={15}
            error={errores.microchip}
          />
        </Campo>
        <div className="flex flex-col justify-center gap-2 pb-4 sm:pt-5">
          <label className="flex items-center gap-2 text-[13px] text-[#111827]">
            <input
              type="checkbox"
              checked={datos.vacunado}
              onChange={cambiar('vacunado')}
              className="h-4 w-4 accent-[#14442A]"
            />
            Vacunado
          </label>
          <label className="flex items-center gap-2 text-[13px] text-[#111827]">
            <input
              type="checkbox"
              checked={datos.desparasitado}
              onChange={cambiar('desparasitado')}
              className="h-4 w-4 accent-[#14442A]"
            />
            Desparasitado
          </label>
        </div>
        <Campo etiqueta="Descripción" completo>
          <AreaTexto
            value={datos.descripcion}
            onChange={cambiar('descripcion')}
            placeholder="Carácter, cuidados, observaciones..."
            maxLength={1000}
          />
        </Campo>
      </div>
    </Modal>
  );
}
