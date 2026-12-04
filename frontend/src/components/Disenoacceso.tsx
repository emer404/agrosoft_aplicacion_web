import type { ReactNode } from 'react'
import { Leaf } from 'lucide-react'
import farmBg from '../assets/farm_bg.png'

interface DisenoaccesoProps {
  children: ReactNode
  title: string
  subtitle: string
  titleClassName?: string
  contentClassName?: string
}

const Disenoacceso = ({
  children,
  title,
  subtitle,
  titleClassName = 'text-3xl',
  contentClassName = 'max-w-lg',
}: DisenoaccesoProps) => {
  return (
    <div className='flex min-h-dvh flex-col lg:flex-row'>
      {/* lado izquierdo - panel verde de Agrosoft (solo escritorio) */}
      <div className='relative hidden w-1/2 bg-[#144B29] lg:flex flex-col justify-center items-center px-8 overflow-hidden'>
        {/* fotografía de finca, apagada bajo las capas verdes */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 bg-cover bg-center'
          style={{
            backgroundImage: `url(${farmBg})`,
            filter: 'saturate(0.85) contrast(1.03)',
          }}
        />

        {/* capa 1: verde oscuro de arriba a abajo */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0'
          style={{
            backgroundImage:
              'linear-gradient(to bottom, rgba(18,66,36,0.52) 0%, rgba(12,48,26,0.66) 50%, rgba(8,32,18,0.82) 100%)',
          }}
        />

        {/* capa 2: intensifica el lado izquierdo */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0'
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(6,26,15,0.68) 0%, rgba(6,26,15,0.38) 42%, rgba(6,26,15,0.1) 74%, rgba(6,26,15,0) 100%)',
          }}
        />

        {/* viñeta sutil: hunde bordes y esquinas para dar profundidad */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0'
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 62% 42%, rgba(4,20,12,0) 30%, rgba(4,20,12,0.2) 70%, rgba(4,20,12,0.42) 100%)',
          }}
        />

        {/* patrón de cuadrícula tenue */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0'
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 85%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 85%)',
          }}
        />

        <div className='relative flex flex-col items-center text-center max-w-md [text-shadow:0_1px_3px_rgba(0,0,0,0.35)]'>
          <div className='relative inline-block'>
            <div className='absolute right-full top-1/2 -translate-y-1/2 mr-4 w-14 h-14 rounded-2xl bg-[#0D9E31] flex items-center justify-center'>
              <Leaf aria-hidden='true' className='w-8 h-8 text-white' strokeWidth={2} />
            </div>
            <div className='text-white font-bold text-5xl'>
              Agro<span className='text-[#6DD4A0]'>soft</span>
            </div>
          </div>

          <div className='text-white text-lg font-medium tracking-wide mt-8'>
            Gestión de finca
          </div>

          <p className='text-white/80 text-sm font-light leading-relaxed mt-3'>
            Optimiza tus cultivos y administra tu tierra de forma inteligente.
          </p>
        </div>
      </div>

      {/* cabecera de marca en móvil/tableta: fotografía con corte inclinado */}
      <div className='relative lg:hidden'>
        <div
          className='relative flex h-40 items-center justify-center overflow-hidden rounded-bl-[1.5rem] bg-[#144B29] px-5 sm:h-44'
          style={{
            clipPath: 'polygon(0 0, 100% 0, 100% 72%, 0 100%)',
          }}
        >
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0 bg-cover bg-center'
            style={{
              backgroundImage: `url(${farmBg})`,
              filter: 'saturate(0.85) contrast(1.03)',
            }}
          />
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0'
            style={{
              backgroundImage:
                'linear-gradient(to bottom, rgba(16,58,31,0.55) 0%, rgba(8,32,18,0.78) 100%)',
            }}
          />
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0'
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(6,26,15,0.45) 0%, rgba(6,26,15,0.1) 55%, rgba(6,26,15,0) 100%)',
            }}
          />
          <div className='relative -mt-4 flex items-center gap-3'>
            <div className='w-10 h-10 rounded-xl bg-[#0D9E31] flex items-center justify-center'>
              <Leaf aria-hidden='true' className='w-6 h-6 text-white' strokeWidth={2} />
            </div>
            <div className='text-white font-bold text-3xl [text-shadow:0_1px_3px_rgba(0,0,0,0.35)]'>
              Agro<span className='text-[#6DD4A0]'>soft</span>
            </div>
          </div>
        </div>
      </div>

      {/* lado derecho - contenido de autenticificación */}
      <div className='flex w-full flex-1 flex-col justify-center items-center bg-white font-bold px-5 pt-10 pb-24 sm:px-8 lg:px-0 lg:py-10'>
        <div className={`flex flex-col gap-6 w-full lg:px-8 ${contentClassName}`}>
          <div className={`text-[#144B29] font-bold break-words ${titleClassName}`}>
            {title}
          </div>
          <div className='text-[#0D9E31] mt-1'>{subtitle}</div>
          
          {/* contenido dinámico */}
          <div className='mt-5 flex flex-col gap-4'>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Disenoacceso
