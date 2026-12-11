import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  ClipboardCheck,
  ClipboardList,
  Handshake,
  History,
  Image,
  Users,
  Wrench,
} from 'lucide-react';
import AppShell from '../../components/AppShell';
import ActividadesPage from './ActividadesPage';
import EvidenciasPage from './EvidenciasPage';
import HerramientasPage from './HerramientasPage';
import HistorialPage from './HistorialPage';
import ResponsablesPage from './ResponsablesPage';
import ServiciosPage from './ServiciosPage';

interface Pestana {
  /** Segundo segmento del hash: #actividades/<clave> */
  clave: string;
  etiqueta: string;
  icono: LucideIcon;
  pagina: () => ReactNode;
}

const PESTANAS: Pestana[] = [
  { clave: '', etiqueta: 'Actividades', icono: ClipboardList, pagina: () => <ActividadesPage /> },
  { clave: 'responsables', etiqueta: 'Responsables', icono: Users, pagina: () => <ResponsablesPage /> },
  { clave: 'evidencias', etiqueta: 'Evidencias', icono: Image, pagina: () => <EvidenciasPage /> },
  { clave: 'servicios', etiqueta: 'Servicios', icono: Handshake, pagina: () => <ServiciosPage /> },
  { clave: 'herramientas', etiqueta: 'Herramientas', icono: Wrench, pagina: () => <HerramientasPage /> },
  { clave: 'historial', etiqueta: 'Historial', icono: History, pagina: () => <HistorialPage /> },
];

interface ActividadesProps {
  /** Ruta completa del hash, por ejemplo "actividades/responsables". */
  ruta: string;
}

/** Sección Actividades: encabezado, pestañas y pantalla activa. */
export default function Actividades({ ruta }: ActividadesProps) {
  const clave = ruta.split('/')[1] ?? '';
  const pestanaActiva = PESTANAS.find((pestana) => pestana.clave === clave) ?? PESTANAS[0];

  const navegar = (nuevaClave: string) => {
    window.location.hash = nuevaClave ? `actividades/${nuevaClave}` : 'actividades';
  };

  return (
    <AppShell>
      {/* Encabezado */}
      <div className="page-header animate-fadeIn">
        <div>
          <div className="page-header-eyebrow">
            <ClipboardCheck className="w-[18px] h-[18px]" strokeWidth={2} />
            Actividades
          </div>
          <p className="page-header-sub">
            Gestión de actividades agrícolas y su información relacionada
          </p>
        </div>
      </div>

      {/* Pestañas */}
      <div
        role="tablist"
        aria-label="Secciones de actividades"
        className="flex flex-wrap gap-1 bg-white border border-[#e8ecef] rounded-xl p-1.5 shadow-sm mb-4 animate-fadeIn"
      >
        {PESTANAS.map((pestana) => {
          const Icono = pestana.icono;
          const activa = pestana.clave === pestanaActiva.clave;

          return (
            <button
              key={pestana.clave || 'actividades'}
              type="button"
              role="tab"
              aria-selected={activa}
              onClick={() => navegar(pestana.clave)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-[13.5px] font-semibold transition-colors ${
                activa
                  ? 'bg-[#00692e] text-white shadow-sm'
                  : 'text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#1a1f2e]'
              }`}
            >
              <Icono className="w-4 h-4" strokeWidth={2} />
              {pestana.etiqueta}
            </button>
          );
        })}
      </div>

      {/* Contenido de la pestaña */}
      <div className="animate-fadeIn">{pestanaActiva.pagina()}</div>
    </AppShell>
  );
}
