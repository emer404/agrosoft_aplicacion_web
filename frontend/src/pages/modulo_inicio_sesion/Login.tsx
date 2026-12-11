import { useState } from 'react'
import { isAxiosError } from 'axios'
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import Disenoacceso from '../../components/Disenoacceso'
import { mostrarToast } from '../../components/toastStore'
import { mensajeError } from '../../utils/mensajeError'
import { login } from '../../api/login/loginQueries'
import { guardarSesion } from '../../api/login/sesion'
import { CORREO_VERIFICACION_KEY } from './verificarcorreo'
import {
  iconClass,
  inputActionClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from '../../components/formStyles'

const Login = () => {
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [recordarme, setRecordarme] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setCargando(true)

    try {
      const sesion = await login({ correo: email, password, recordarme })
      guardarSesion(sesion, recordarme)
      mostrarToast('¡Bienvenido!')
      window.location.hash = 'inicio'
    } catch (err) {
      const texto = mensajeError(err, 'Correo o contraseña incorrectos')

      // La cuenta existe pero el correo no está confirmado: llevar a
      // completar la confirmación en lugar de dejar al usuario bloqueado.
      if (
        isAxiosError(err) &&
        err.response?.status === 403 &&
        texto.includes('confirmar tu correo')
      ) {
        sessionStorage.setItem(CORREO_VERIFICACION_KEY, email.trim())
        window.location.hash = 'confirmar-cuenta'
        return
      }

      setError(texto)
    } finally {
      setCargando(false)
    }
  }
  
  return (
    <Disenoacceso
      title="Bienvenidos a Agrosoft"
      subtitle="Ingresa tus datos para acceder a la cuenta"
    >
      <form onSubmit={handleLogin} className='flex flex-col gap-5'>
        <div>
        <label htmlFor='login-email' className={labelClass}>
          correo electronico
        </label>
        <div className='relative'>
          <Mail aria-hidden='true' className={iconClass} />
          <input 
            type='email' 
            placeholder='admin@agrosoft.com' 
            id='login-email' 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            required
            autoComplete='email'
          />
        </div>
      </div>

      <div>
        <label htmlFor='login-password' className={labelClass}>
          contraseña
        </label>
        <div className='relative'>
          <LockKeyhole aria-hidden='true' className={iconClass} />
          <input 
            type={mostrarPassword ? 'text' : 'password'} 
            placeholder='••••••••' 
            id='login-password' 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputActionClass}
            required
            autoComplete='current-password'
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

      <div className='flex flex-wrap items-center gap-x-2 gap-y-2'>
        <input
          type="checkbox"
          id='remember-me'
          checked={recordarme}
          onChange={(e) => setRecordarme(e.target.checked)}
          className='h-5 w-5 rounded border-gray-300 accent-[#144B29] cursor-pointer'
        />
        <label htmlFor="remember-me" className='text-base font-medium text-gray-700 cursor-pointer'>
          Recordarme
        </label>
        <a href='#' onClick={(e) => { e.preventDefault(); window.location.hash = 'recuperar-contrasena'; }} className='text-base font-medium text-green-600 hover:text-green-800 flex justify-between items-center ml-auto'>
          ¿Olvidaste tu contraseña?
        </a>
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
        {cargando ? 'Ingresando…' : 'Iniciar sesión'}
      </button>
      </form>

      <div className="text-center" >
        <p className='text-sm text-gray-600'>
          ¿No tienes una cuenta?{' '}
          <a href='#' onClick={(e) => { e.preventDefault(); window.location.hash = 'crear-cuenta'; }} className='font-semibold text-green-600 hover:text-green-800'>
            Regístrate aquí
          </a>
        </p>
      </div>
    </Disenoacceso>
  )
}

export default Login
