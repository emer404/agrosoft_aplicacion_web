import { useState } from 'react'
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import Disenoacceso from '../../components/Disenoacceso'
import { crearCuenta } from '../../api/login/registroQueries'
import { solicitarCodigo } from '../../api/login/emailCodeQueries'
import { mensajeError } from '../../utils/mensajeError'
import { AVISO_CODIGO_KEY, CORREO_VERIFICACION_KEY } from './verificarcorreo'
import {
  iconClass,
  inputActionClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from '../../components/formStyles'

const CrearCuenta = () => {
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmarPassword, setConfirmarPassword] = useState('')
  const [aceptaTerminos, setAceptaTerminos] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmarPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    if (!aceptaTerminos) {
      setError('Debes aceptar los términos y condiciones')
      return
    }

    setCargando(true)

    try {
      await crearCuenta({
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        correo: email,
        password,
      })
      const correo = email.trim()
      sessionStorage.setItem(CORREO_VERIFICACION_KEY, correo)
      // Si el envío falla, la pantalla de confirmación lo muestra y permite
      // reenviarlo; nunca se oculta el error al usuario.
      try {
        await solicitarCodigo({ correo, tipo: 'VERIFICACION' })
      } catch (err) {
        sessionStorage.setItem(
          AVISO_CODIGO_KEY,
          mensajeError(
            err,
            'No pudimos enviar el código a tu correo. Usa "Reenviar código" para intentarlo de nuevo.',
          ),
        )
      }
      window.location.hash = 'confirmar-cuenta'
    } catch (err) {
      setError(mensajeError(err, 'No se pudo crear la cuenta'))
    } finally {
      setCargando(false)
    }
  }

  return (
    <Disenoacceso 
      title="Crear cuenta"
      subtitle="Completa tus datos para comenzar a usar AgroSoft."
    >
      <form onSubmit={handleSubmit} className='flex flex-col gap-5'>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <div>
          <label htmlFor='signup-name' className={labelClass}>
            Nombre
          </label>
          <div className='relative'>
            <UserRound aria-hidden='true' className={iconClass} />
            <input 
              type='text' 
              placeholder='Tu nombre' 
              id='signup-name' 
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className={inputClass}
              required
              autoComplete='given-name'
            />
          </div>
        </div>
        <div>
          <label htmlFor='signup-lastname' className={labelClass}>
            Apellido
          </label>
          <div className='relative'>
            <UserRound aria-hidden='true' className={iconClass} />
            <input 
              type='text' 
              placeholder='Tu apellido' 
              id='signup-lastname' 
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              className={inputClass}
              required
              autoComplete='family-name'
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor='signup-email' className={labelClass}>
          correo electronico
        </label>
        <div className='relative'>
          <Mail aria-hidden='true' className={iconClass} />
          <input 
            type='email' 
            placeholder='tu@email.com' 
            id='signup-email' 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            required
            autoComplete='email'
          />
        </div>
      </div>

      <div>
        <label htmlFor='signup-password' className={labelClass}>
          contraseña
        </label>
        <div className='relative'>
          <LockKeyhole aria-hidden='true' className={iconClass} />
          <input 
            type={mostrarPassword ? 'text' : 'password'} 
            placeholder='••••••••' 
            id='signup-password' 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputActionClass}
            required
            minLength={8}
            autoComplete='new-password'
          />

          <button 
            type="button"
            onClick={() => setMostrarPassword(!mostrarPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {mostrarPassword ? <EyeOff aria-hidden='true' className="w-5 h-5" /> : <Eye aria-hidden='true' className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div>
        <label htmlFor='signup-password-confirm' className={labelClass}>
          confirmar contraseña
        </label>
        <div className='relative'>
          <LockKeyhole aria-hidden='true' className={iconClass} />
          <input 
            type={mostrarPassword ? 'text' : 'password'} 
            placeholder='••••••••' 
            id='signup-password-confirm' 
            value={confirmarPassword}
            onChange={(e) => setConfirmarPassword(e.target.value)}
            className={inputActionClass}
            required
            minLength={8}
            autoComplete='new-password'
          />
        </div>
      </div>

      <div className='flex items-start gap-2'>
        <input
          type="checkbox"
          id='accept-terms'
          checked={aceptaTerminos}
          onChange={(e) => setAceptaTerminos(e.target.checked)}
          className='h-4 w-4 rounded border-gray-300 accent-[#144B29] cursor-pointer'
        />
        <label htmlFor="accept-terms" className='text-sm font-medium text-gray-700 cursor-pointer'>
          Acepto los términos y condiciones
        </label>
      </div>

      {error && (
        <p role='alert' className='text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2'>
          {error}
        </p>
      )}
      
      <button
        type="submit"
        disabled={cargando}
        className={primaryButtonClass}
      >
        {cargando ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>
      </form>

      <div className="text-center" >
        <p className='text-sm text-gray-600'>
          ¿Ya tienes una cuenta?{' '}
          <a href='#' onClick={(e) => { e.preventDefault(); window.location.hash = 'login'; }} className='font-semibold text-green-600 hover:text-green-800'>
            Inicia sesión aquí
          </a>
        </p>
      </div>
    </Disenoacceso>
  )
}

export default CrearCuenta
