import { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cerrarSesion } from '../api/login/sesion';
import {
  Home,
  User,
  Sprout,
  Map,
  ClipboardCheck,
  Bug,
  Package,
  DollarSign,
  Wifi,
  GraduationCap,
  BarChart3,
  Users,
  Settings,
  LogOut,
  ChevronDown,
  Leaf,
  BookOpen,
  PawPrint
} from 'lucide-react';

type HijoMenu = { name: string; icon: LucideIcon; ruta: string };

type ItemMenu = { name: string; icon: LucideIcon; ruta?: string; hijos?: HijoMenu[] };

type MenuItem = { divider: true } | ItemMenu;

/**
 * Solo los ítems con `ruta` (o con hijos que la tengan) abren una pantalla.
 * Los demás se muestran deshabilitados con el aviso "Próximamente".
 */
const MENU: MenuItem[] = [
  { name: 'Inicio', icon: Home, ruta: 'inicio' },
  { name: 'Cultivos', icon: Sprout, ruta: 'cultivos' },
  { name: 'Lotes', icon: Map, ruta: 'lotes' },
  { name: 'Actividades', icon: ClipboardCheck, ruta: 'actividades' },
  { divider: true },
  { name: 'Fitosanidad', icon: Bug, ruta: 'fitosanidad' },
  { name: 'Wiki Agronómica', icon: BookOpen, ruta: 'wiki' },
  { divider: true },
  { name: 'Stock', icon: Package, ruta: 'inventario' },
  { name: 'Ventas', icon: DollarSign },
  { name: 'Perritos', icon: PawPrint, ruta: 'perritos' },
  { name: 'IoT / Sensores', icon: Wifi, ruta: 'iot' },
  { divider: true },
  { name: 'Administración', icon: GraduationCap },
  { divider: true },
  { name: 'Estadísticas', icon: BarChart3 },
  {
    name: 'Configuración',
    icon: Settings,
    hijos: [
      { name: 'Perfil', icon: User, ruta: 'perfil' },
      { name: 'Usuarios', icon: Users, ruta: 'usuarios' },
    ],
  },
];

/** Ruta del hash → nombre del ítem (o de la pantalla hija) que la representa. */
const NOMBRE_POR_RUTA: Record<string, string> = (() => {
  const mapa: Record<string, string> = {};
  for (const item of MENU) {
    if ('divider' in item) continue;
    if (item.ruta) mapa[item.ruta] = item.name;
    for (const hijo of item.hijos ?? []) mapa[hijo.ruta] = hijo.name;
  }
  return mapa;
})();

/** Ítem activo según la ruta real. Sin ruta reconocida no se resalta nada. */
const itemDesdeRuta = (): string | null => {
  const ruta = window.location.hash.replace(/^#/, '').split('/')[0];
  return NOMBRE_POR_RUTA[ruta] ?? null;
};

/* ── Paleta del sidebar (medida desde el diseño) ───────────── */
const BG = 'bg-[#1a3028]';           // fondo
const ACTIVE_BG = 'bg-[#2d5240]';    // ítem activo
const HOVER_BG = 'hover:bg-[#22392f]';
const DIVIDER = 'bg-[#31453e]';      // separadores
const ACCENT = 'bg-[#22c55e]';       // barra e icono de marca
const TEXT = 'text-[#d6dad8]';       // texto / iconos inactivos
const MUTED = 'text-[#7d8c86]';      // subtítulo del logo
const DISABLED = 'text-[#788581]';   // ítems sin pantalla todavía

/** Clases compartidas por el aside de escritorio y el drawer móvil. */
const ASIDE_BASE = `w-[220px] flex-shrink-0 flex flex-col ${BG} ${TEXT} select-none font-sans`;

interface ContenidoProps {
  activeItem: string | null;
  onSeleccionar: (item: ItemMenu) => void;
  onCerrarSesion: () => void;
}

/** Contenido interno del menú, idéntico en escritorio y en el drawer. */
function ContenidoMenu({ activeItem, onSeleccionar, onCerrarSesion }: ContenidoProps) {
  // El grupo arranca abierto si la ruta actual es una de sus pantallas.
  const [configAbierta, setConfigAbierta] = useState(
    () => MENU.some((item) => 'hijos' in item && item.hijos?.some((hijo) => hijo.name === activeItem)),
  );

  return (
    <>
      {/* Logo + Navegación */}
      <div className="flex flex-col flex-1 min-h-0 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-[#31453e]">

        {/* Logo */}
        <div className="flex items-center gap-[11px] pl-[10px] pr-[10px] pt-[13px] pb-[18px]">
          <div className={`w-[34px] h-[34px] rounded-[8px] ${ACCENT} flex items-center justify-center shrink-0`}>
            <Leaf className="w-[19px] h-[19px] text-white" strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="text-white text-[14px] font-bold tracking-[0.08em] leading-none">AGRO<span className="text-[#6DD4A0]">SOFT</span></h1>
            <span className={`block text-[11px] ${MUTED} leading-none mt-[6px] font-normal`}>Gestión de finca</span>
          </div>
        </div>

        {/* Separador bajo el logo */}
        <div className={`h-px ${DIVIDER}`} />

        {/* Opciones de menú */}
        <nav className="flex flex-col gap-px px-[5px] pt-[10px] pb-[10px] flex-1">
          {MENU.map((item, index) => {
            if ('divider' in item) {
              return <div key={index} className={`h-px ${DIVIDER} my-[5px] mx-[5px]`} />;
            }

            const Icon = item.icon;
            const hijos = item.hijos ?? [];
            const esGrupo = hijos.length > 0;
            const disponible = esGrupo || Boolean(item.ruta);
            // Un grupo nunca se marca activo: el resaltado va en la pantalla elegida.
            const isActive = !esGrupo && activeItem === item.name;
            const abierto = esGrupo && configAbierta;

            return (
              <div key={item.name}>
                <button
                  type="button"
                  onClick={() => {
                    if (!disponible) return;
                    if (esGrupo) setConfigAbierta(!configAbierta);
                    else onSeleccionar(item);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  aria-expanded={esGrupo ? abierto : undefined}
                  aria-disabled={disponible ? undefined : true}
                  title={disponible ? undefined : 'Próximamente'}
                  className={`relative w-full h-[39px] flex items-center pl-[15px] pr-[15px] rounded-[8px] text-[14px] text-left transition-colors ${
                    isActive
                      ? `${ACTIVE_BG} text-white font-semibold`
                      : disponible
                        ? `${TEXT} font-medium ${HOVER_BG} hover:text-white`
                        : `${DISABLED} font-medium cursor-not-allowed`
                  }`}
                >
                  {isActive && (
                    <span className={`absolute -left-[3px] top-1/2 -translate-y-1/2 w-[3px] h-[31px] rounded-full ${ACCENT}`} />
                  )}

                  <Icon className="w-[17px] h-[17px] shrink-0" strokeWidth={1.9} />
                  <span className="ml-[11px] truncate">{item.name}</span>

                  {esGrupo ? (
                    <ChevronDown
                      className={`w-[16px] h-[16px] ml-auto shrink-0 text-[#788581] transition-transform duration-200 ${
                        abierto ? '' : '-rotate-90'
                      }`}
                      strokeWidth={2}
                    />
                  ) : (
                    !disponible && (
                      <span className="ml-auto shrink-0 text-[10px] uppercase tracking-[0.04em] text-[#6f827b]">
                        Pronto
                      </span>
                    )
                  )}
                </button>

                {/* Pantallas del grupo */}
                {abierto && (
                  <div className="mt-px flex flex-col gap-px">
                    {hijos.map((hijo) => {
                      const IconoHijo = hijo.icon;
                      const hijoActivo = activeItem === hijo.name;

                      return (
                        <button
                          key={hijo.name}
                          type="button"
                          onClick={() => onSeleccionar(hijo)}
                          aria-current={hijoActivo ? 'page' : undefined}
                          className={`relative w-full h-[39px] flex items-center pl-[38px] pr-[15px] rounded-[8px] text-[14px] text-left transition-colors ${
                            hijoActivo
                              ? `${ACTIVE_BG} text-white font-semibold`
                              : `${TEXT} font-medium ${HOVER_BG} hover:text-white`
                          }`}
                        >
                          <IconoHijo className="w-[16px] h-[16px] shrink-0" strokeWidth={1.9} />
                          <span className="ml-[11px] truncate">{hijo.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Cerrar sesión */}
      <div className={`border-t border-[#31453e] px-[5px] pt-[10px] pb-[17px]`}>
        <button
          type="button"
          onClick={onCerrarSesion}
          className={`w-full h-[39px] flex items-center pl-[15px] pr-[15px] rounded-[8px] text-[14px] text-left ${TEXT} font-medium ${HOVER_BG} hover:text-white transition-colors`}
        >
          <LogOut className="w-[17px] h-[17px] shrink-0" strokeWidth={1.9} />
          <span className="ml-[11px]">Cerrar sesión</span>
        </button>
      </div>
    </>
  );
}

interface BarraLateralProps {
  /** Drawer móvil abierto. En escritorio el sidebar siempre es visible. */
  abierta?: boolean;
  /** Se dispara para cerrar el drawer móvil. */
  onCerrar?: () => void;
}

export default function BarraLateral({ abierta = false, onCerrar }: BarraLateralProps) {
  const [activeItem, setActiveItem] = useState<string | null>(itemDesdeRuta);
  const drawerRef = useRef<HTMLElement>(null);

  // Mantiene resaltado el ítem correcto al navegar con el hash.
  useEffect(() => {
    const sincronizar = () => setActiveItem(itemDesdeRuta());
    window.addEventListener('hashchange', sincronizar);
    return () => window.removeEventListener('hashchange', sincronizar);
  }, []);

  // Al abrir el drawer móvil, el foco entra en el menú.
  useEffect(() => {
    if (abierta) drawerRef.current?.focus();
  }, [abierta]);

  const handleCerrarSesion = async () => {
    await cerrarSesion();
    window.location.hash = 'login';
  };

  const seleccionar = (item: ItemMenu) => {
    // Sin ruta no hay navegación: el resaltado se deriva del hash real.
    if (!item.ruta) return;
    window.location.hash = item.ruta;
    setActiveItem(itemDesdeRuta());
    // En móvil el menú se cierra al elegir una opción.
    onCerrar?.();
  };

  return (
    <>
      {/* Escritorio: sidebar permanente de 220 px (diseño sin cambios) */}
      <aside className={`${ASIDE_BASE} hidden lg:flex h-screen`}>
        <ContenidoMenu
          activeItem={activeItem}
          onSeleccionar={seleccionar}
          onCerrarSesion={handleCerrarSesion}
        />
      </aside>

      {/* Móvil / tablet: drawer superpuesto */}
      {abierta && (
        <div className="lg:hidden">
          {/* Overlay semitransparente: cierra al pulsar fuera */}
          <div
            className="fixed inset-0 z-[65] bg-black/50"
            aria-hidden="true"
            onClick={onCerrar}
          />

          <aside
            ref={drawerRef}
            id="menu-lateral"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación"
            tabIndex={-1}
            className={`${ASIDE_BASE} fixed inset-y-0 left-0 z-[70] h-[100dvh] shadow-[0_10px_40px_rgba(0,0,0,0.35)] animate-slideIn`}
          >
            <ContenidoMenu
              activeItem={activeItem}
              onSeleccionar={seleccionar}
              onCerrarSesion={handleCerrarSesion}
            />
          </aside>
        </div>
      )}
    </>
  );
}
