import { useEffect, useState } from "react";
import Dashboard from "./pages/Dashboard";
import Inventario from "./pages/Inventario";
import Fitosanidad from "./pages/Fitosanidad";
import IoT from "./pages/iot/IoT";
import Perfil from "./pages/Perfil";
import Usuarios from "./pages/Usuarios";
import Cultivos from "./pages/cultivos/Cultivos";
import Lotes from "./pages/lotes/Lotes";
import Actividades from "./pages/actividades/Actividades";
import WikiAgronomica from "./pages/wiki/WikiAgronomica";
import Perritos from "./pages/perritos/Perritos";
import Login from "./pages/modulo_inicio_sesion/Login";
import CrearCuenta from "./pages/modulo_inicio_sesion/CrearCuenta";
import RecuperarContrasena from "./pages/modulo_inicio_sesion/RecuperarContrasena";
import VerificarCodigo from "./pages/modulo_inicio_sesion/VerificarCodigo";
import ActualizarContrasena from "./pages/modulo_inicio_sesion/ActualizarContrasena";
import ConfirmarCuenta from "./pages/modulo_inicio_sesion/verificarcorreo";
import ChatAsistente from "./components/ChatAsistente";
import Toast from "./components/Toast";
import { obtenerUsuario } from "./api/login/sesion";

// Re-exportación histórica: los componentes importan el tipo desde "../App"
export type { Producto } from "./pages/Inventario";

const obtenerRuta = () => window.location.hash.replace(/^#/, "") || "inicio";

// Rutas privadas donde se muestra el chat flotante del asistente
// (agrega aquí cada página nueva: "ventas", "cultivos", ...)
const RUTAS_CON_ASISTENTE = new Set([
  "inicio",
  "inventario",
  "fitosanidad",
  "actividades",
  "cultivos",
  "lotes",
  "iot",
  "wiki",
  "perritos",
]);

// Rutas del módulo de inicio de sesión donde también se muestra el asistente
const RUTAS_PUBLICAS_CON_ASISTENTE = new Set([
  "login",
  "crear-cuenta",
  "recuperar-contrasena",
  "verificar-codigo",
  "actualizar-contrasena",
  "confirmar-cuenta",
]);

function App() {
  const [ruta, setRuta] = useState(obtenerRuta);
  // Actividades usa subrutas (#actividades/responsables, etc.).
  const rutaBase = ruta.split("/")[0];

  useEffect(() => {
    const alCambiarHash = () => setRuta(obtenerRuta());
    window.addEventListener("hashchange", alCambiarHash);
    return () => window.removeEventListener("hashchange", alCambiarHash);
  }, []);

  // La cookie de sesión es HttpOnly: el frontend solo puede comprobar el
  // perfil guardado; el backend valida el token en cada petición.
  const autenticado = Boolean(obtenerUsuario());

  useEffect(() => {
    // Con sesión, aterrizar en #login o sin hash debe normalizarse a
    // #inicio: si no, el Dashboard se pinta pero la URL y el menú lateral
    // (que derivan el ítem activo del hash) quedan desincronizados.
    // La condición de "sin hash" se evalúa sobre window.location.hash y no
    // sobre `ruta`, porque obtenerRuta() ya traduce el hash vacío a
    // "inicio" y la comparación ruta === "" nunca se cumpliría.
    if (autenticado && (rutaBase === "login" || window.location.hash === "")) {
      window.location.hash = "inicio";
    }
  }, [autenticado, rutaBase]);

  const contenido = (() => {
    switch (rutaBase) {
      case "crear-cuenta":
        return <CrearCuenta />;
      case "recuperar-contrasena":
        return <RecuperarContrasena />;
      case "verificar-codigo":
        return <VerificarCodigo />;
      case "actualizar-contrasena":
        return <ActualizarContrasena />;
      case "confirmar-cuenta":
        return <ConfirmarCuenta />;
      case "inicio":
        return autenticado ? <Dashboard /> : <Login />;
      case "inventario":
        return autenticado ? <Inventario /> : <Login />;
      case "fitosanidad":
        return autenticado ? <Fitosanidad /> : <Login />;
      case "wiki":
        return autenticado ? <WikiAgronomica /> : <Login />;
      case "actividades":
        return autenticado ? <Actividades ruta={ruta} /> : <Login />;
      case "cultivos":
        return autenticado ? <Cultivos /> : <Login />;
      case "lotes":
        return autenticado ? <Lotes /> : <Login />;
      case "iot":
        return autenticado ? <IoT /> : <Login />;
      case "perritos":
        return autenticado ? <Perritos /> : <Login />;
      case "perfil":
        return autenticado ? <Perfil /> : <Login />;
      case "usuarios":
        return autenticado ? <Usuarios /> : <Login />;
      default:
        return autenticado ? <Dashboard /> : <Login />;
    }
  })();

  return (
    <>
      {contenido}
      <Toast />
      {(RUTAS_PUBLICAS_CON_ASISTENTE.has(rutaBase) ||
        (autenticado && RUTAS_CON_ASISTENTE.has(rutaBase))) && <ChatAsistente />}
    </>
  );
}

export default App;
