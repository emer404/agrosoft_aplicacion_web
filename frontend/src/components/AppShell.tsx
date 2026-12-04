import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import BarraLateral from './sidebar';
import Topbar from './Topbar';

interface AppShellProps {
  children: ReactNode;
  /** Placeholder del buscador del topbar */
  placeholder?: string;
}

/**
 * Shell de las pantallas privadas: sidebar + topbar + contenido.
 *
 * Centraliza el comportamiento responsive del menú lateral para que cada
 * módulo nuevo lo herede sin repetir lógica:
 *  - escritorio (lg+): sidebar fijo de 220 px y contenido a su lado;
 *  - móvil/tablet: sidebar oculto, botón hamburguesa en el topbar y drawer
 *    superpuesto con overlay, cierre por Escape, clic fuera y al navegar.
 */
export default function AppShell({ children, placeholder }: AppShellProps) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = useCallback(() => setMenuAbierto(false), []);
  const abrirMenu = useCallback(() => setMenuAbierto(true), []);

  // Cierra el drawer con Escape y bloquea el scroll de fondo mientras está abierto.
  useEffect(() => {
    if (!menuAbierto) return;

    const alPresionarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setMenuAbierto(false);
    };

    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', alPresionarTecla);

    return () => {
      window.removeEventListener('keydown', alPresionarTecla);
      document.body.style.overflow = overflowPrevio;
    };
  }, [menuAbierto]);

  // El menú móvil no debe quedar abierto al pasar a escritorio.
  useEffect(() => {
    const consulta = window.matchMedia('(min-width: 1024px)');
    const alCambiar = (evento: MediaQueryListEvent) => {
      if (evento.matches) setMenuAbierto(false);
    };
    consulta.addEventListener('change', alCambiar);
    return () => consulta.removeEventListener('change', alCambiar);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden">
      <BarraLateral abierta={menuAbierto} onCerrar={cerrarMenu} />

      <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#f4f6f8]">
        <Topbar
          placeholder={placeholder}
          onAbrirMenu={abrirMenu}
          menuAbierto={menuAbierto}
        />

        <main
          className={`flex-1 min-h-0 overflow-x-hidden p-4 sm:p-6 lg:p-8 lg:overflow-y-auto ${
            menuAbierto ? 'overflow-hidden' : 'overflow-y-auto'
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
