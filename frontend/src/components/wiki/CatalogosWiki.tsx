import { useState } from 'react';
import { BookOpen, Plus, Trash2 } from 'lucide-react';

import type {
  TipoCultivoWiki,
  WikiTipoEpa,
} from '../../api/wiki_agronomica/wikiAgronomicaTypes';
import { TIPOS_EPA } from '../../api/wiki_agronomica/wikiAgronomicaTypes';
import {
  crearTipoCultivoWiki,
  crearWikiTipoEpa,
  eliminarTipoCultivoWiki,
  eliminarWikiTipoEpa,
} from '../../api/wiki_agronomica/wikiAgronomicaMutations';
import { mostrarToast } from '../toastStore';
import { Entrada, Seleccion } from '../agro/Campo';
import Modal, { Boton } from '../agro/Modal';
import { mensajeDeError } from '../agro/utilidades';

interface Props {
  abierto: boolean;
  tiposCultivosWiki: TipoCultivoWiki[];
  wikiTiposEpa: WikiTipoEpa[];
  alCerrar: () => void;
  /** Recarga los catálogos en la pantalla principal. */
  alCambiar: () => void;
}

/**
 * Catálogos de la wiki (escrituras solo ADMIN en el backend):
 * tipos de cultivo y tipos de EPA.
 */
export default function CatalogosWiki({
  abierto,
  tiposCultivosWiki,
  wikiTiposEpa,
  alCerrar,
  alCambiar,
}: Props) {
  const [nuevoTipoCultivo, setNuevoTipoCultivo] = useState('');
  const [nuevoWikiTipo, setNuevoWikiTipo] = useState('');
  const [nuevoEnum, setNuevoEnum] = useState<string>(TIPOS_EPA[0]);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');

  const ejecutar = async (accion: () => Promise<void>, exito: string) => {
    try {
      setOcupado(true);
      setError('');
      await accion();
      mostrarToast(exito);
      alCambiar();
    } catch (e) {
      setError(mensajeDeError(e, 'No se pudo actualizar el catálogo.'));
    } finally {
      setOcupado(false);
    }
  };

  const agregarTipoCultivo = () => {
    const nombre = nuevoTipoCultivo.trim();
    if (!nombre) return;
    void ejecutar(async () => {
      await crearTipoCultivoWiki({ nombre });
      setNuevoTipoCultivo('');
    }, 'Tipo de cultivo agregado');
  };

  const agregarWikiTipo = () => {
    const nombre = nuevoWikiTipo.trim();
    if (!nombre) return;
    void ejecutar(async () => {
      await crearWikiTipoEpa({ nombre, tipoEpaEnum: nuevoEnum });
      setNuevoWikiTipo('');
    }, 'Tipo de EPA agregado');
  };

  return (
    <Modal
      abierto={abierto}
      titulo="Catálogos de la wiki"
      icono={<BookOpen className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={680}
      pie={
        <Boton estilo="secundario" onClick={alCerrar}>
          Cerrar
        </Boton>
      }
    >
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <section>
          <h4 className="mb-2 text-[12px] font-bold uppercase tracking-wide text-[#6B7280]">
            Tipos de cultivo
          </h4>
          <div className="flex gap-2">
            <Entrada
              value={nuevoTipoCultivo}
              onChange={(e) => setNuevoTipoCultivo(e.target.value)}
              placeholder="Ej: Café"
            />
            <Boton
              onClick={agregarTipoCultivo}
              disabled={ocupado || !nuevoTipoCultivo.trim()}
              className="shrink-0 px-3"
            >
              <Plus className="h-[14px] w-[14px]" />
            </Boton>
          </div>
          <ul className="mt-3 divide-y divide-[#F0F1F3] rounded-lg border border-[#E5E7EB]">
            {tiposCultivosWiki.length === 0 && (
              <li className="px-3 py-3 text-[12.5px] text-[#9CA3AF]">
                Sin tipos de cultivo.
              </li>
            )}
            {tiposCultivosWiki.map((tipo) => (
              <li
                key={tipo.id}
                className="flex items-center justify-between px-3 py-2"
              >
                <span className="truncate text-[13px] text-[#111827]">
                  {tipo.nombre}
                </span>
                <Eliminar
                  ocupado={ocupado}
                  onClick={() =>
                    void ejecutar(
                      () => eliminarTipoCultivoWiki(tipo.id),
                      'Tipo de cultivo eliminado',
                    )
                  }
                />
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h4 className="mb-2 text-[12px] font-bold uppercase tracking-wide text-[#6B7280]">
            Tipos de EPA
          </h4>
          <div className="flex gap-2">
            <Entrada
              value={nuevoWikiTipo}
              onChange={(e) => setNuevoWikiTipo(e.target.value)}
              placeholder="Ej: Roya"
            />
            <Seleccion
              value={nuevoEnum}
              onChange={(e) => setNuevoEnum(e.target.value)}
              opciones={TIPOS_EPA}
              className="w-[150px] shrink-0"
            />
            <Boton
              onClick={agregarWikiTipo}
              disabled={ocupado || !nuevoWikiTipo.trim()}
              className="shrink-0 px-3"
            >
              <Plus className="h-[14px] w-[14px]" />
            </Boton>
          </div>
          <ul className="mt-3 divide-y divide-[#F0F1F3] rounded-lg border border-[#E5E7EB]">
            {wikiTiposEpa.length === 0 && (
              <li className="px-3 py-3 text-[12.5px] text-[#9CA3AF]">
                Sin tipos de EPA.
              </li>
            )}
            {wikiTiposEpa.map((tipo) => (
              <li
                key={tipo.id}
                className="flex items-center justify-between gap-2 px-3 py-2"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[13px] text-[#111827]">
                    {tipo.nombre}
                  </span>
                  <span className="text-[10.5px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
                    {tipo.tipoEpaEnum}
                  </span>
                </span>
                <Eliminar
                  ocupado={ocupado}
                  onClick={() =>
                    void ejecutar(
                      () => eliminarWikiTipoEpa(tipo.id),
                      'Tipo de EPA eliminado',
                    )
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Modal>
  );
}

function Eliminar({
  ocupado,
  onClick,
}: {
  ocupado: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title="Eliminar"
      aria-label="Eliminar"
      disabled={ocupado}
      onClick={onClick}
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#FECACA] text-[#EF4444] transition hover:bg-[#FEF2F2] disabled:opacity-40"
    >
      <Trash2 className="h-[13px] w-[13px]" />
    </button>
  );
}
