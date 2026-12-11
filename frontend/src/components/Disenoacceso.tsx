import type { ReactNode } from 'react'
import { Leaf } from 'lucide-react'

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
      <div className='relative hidden w-1/2 bg-[#0E311D] lg:flex flex-col justify-center items-center px-8 overflow-hidden'>
        {/* capas lineales oscuras: dan profundidad sin fotografía */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0'
          style={{
            backgroundImage:
              'linear-gradient(to bottom, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.20) 100%)',
          }}
        />
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0'
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.06) 40%, rgba(0,0,0,0) 75%)',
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

      {/* cabecera de marca en móvil/tableta: mismo tratamiento que el panel izquierdo */}
      <div className='relative lg:hidden'>
        <div
          className='relative flex h-40 items-center justify-center overflow-hidden rounded-bl-[1.5rem] bg-[#0E311D] px-5 sm:h-44'
          style={{
            clipPath: 'polygon(0 0, 100% 0, 100% 72%, 0 100%)',
          }}
        >
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0'
            style={{
              backgroundImage:
                'linear-gradient(to bottom, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.20) 100%)',
            }}
          />
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0'
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.06) 40%, rgba(0,0,0,0) 75%)',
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
