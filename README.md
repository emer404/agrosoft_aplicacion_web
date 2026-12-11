# AGROSOFT

Sistema de gestión agropecuaria: administra el módulo de inicio de sesión (registro,
verificación por correo, recuperación de contraseña, roles y permisos) junto con los
módulos de negocio (inventario, insumos, reservas, clientes, productos, lotes de
producción, ventas, facturas, pagos, actividades de campo, historial y evidencias) y un
asistente conversacional que responde a través de un workflow de n8n.

Este README documenta el **entorno de desarrollo compartido del equipo**: los valores de
aquí son los que realmente usa el proyecto (puertos, base de datos, contenedores,
variables). Si sigues estos pasos no necesitas editar código para ejecutarlo.

---

## 1. Descripción

AGROSOFT es una aplicación web con dos piezas independientes:

- **Backend** (`backend/`): API REST en NestJS sobre PostgreSQL. Autenticación con JWT
  transportado en una cookie `HttpOnly` (el token nunca se expone en el cuerpo de la
  respuesta), roles y permisos, validación de datos y envío de códigos por correo (SMTP).
- **Frontend** (`frontend/`): SPA en React + Vite que consume la API. Usa rutas por hash
  (`#login`, `#crear-cuenta`, `#inventario`, …), por lo que no requiere servidor de rutas.

La carpeta `N8N/` contiene el stack opcional del asistente (n8n + Evolution API + su propia
base y Redis). El resto de la aplicación funciona sin ese stack; solo el chat del asistente
queda deshabilitado.

**MongoDB no está integrado**: el proyecto usa únicamente PostgreSQL.

---

## 2. Arquitectura

```
agrosoft/
├── backend/                 API NestJS (arquitectura hexagonal por módulo)
│   ├── src/
│   │   ├── <modulo>/        domain/ → application/ (casos de uso) → infrastructure/
│   │   │                    (http/controllers, persistence/typeorm)
│   │   ├── shared/          auth (JWT, guards, rate limit), email (SMTP), transacciones
│   │   ├── app.module.ts    TypeORM + carga de todos los módulos
│   │   └── main.ts          validación de .env, CORS, cookie-parser, puerto
│   ├── db/                  schema.sql y seed.sql (esquema versionado)
│   ├── scripts/             utilidades puntuales (helpers de tablas, datos de prueba)
│   └── docker-compose.yml   PostgreSQL de desarrollo
├── frontend/                React 19 + Vite (SPA)
│   └── src/{api,components,pages}
├── N8N/                     stack opcional del asistente (n8n, Evolution API, Redis)
└── scripts/                 setup-dev.sh y check-dev.sh (instalación y verificación)
```

Cada módulo del backend repite la misma estructura (`domain`, `application`,
`infrastructure`), y todos se registran en `app.module.ts`. TypeORM trabaja con
`autoLoadEntities: true` y `synchronize: false`: **el esquema no se crea solo**, se carga
desde `backend/db/schema.sql` (ver sección 10).

---

## 3. Tecnologías

| Capa | Tecnología | Versión usada |
| --- | --- | --- |
| Backend | NestJS | 11.x |
| Backend | TypeORM / pg | 1.1.x / 8.22.x |
| Backend | @nestjs/jwt + cookie-parser | 12.x / 1.4.x |
| Backend | nodemailer (SMTP) | 10.6.x |
| Backend | bcryptjs | 3.0.x |
| Frontend | React / React DOM | 19.2.x |
| Frontend | Vite | 8.1.x |
| Frontend | TypeScript | 6.0.x |
| Frontend | Tailwind CSS | 4.3.x |
| Frontend | axios | 1.19.x |
| Base de datos | PostgreSQL | 16 (imagen `postgres:16`) |
| Asistente (opcional) | n8n / Evolution API | `latest` / 2.3.7 |

Las versiones exactas de las dependencias de Node están fijadas en `backend/package-lock.json`
y `frontend/package-lock.json` (lockfile v3). Usa `npm ci` para instalarlas idénticas.

---

## 4. Requisitos previos

- **Node.js 22 LTS o superior** (el equipo trabaja con Node 24.14). NestJS 11 y Vite 8 no
  arrancan en versiones anteriores.
- **npm 9 o superior** (lockfile v3). Comprueba con `node -v` y `npm -v`.
- **Docker Engine + plugin `docker compose`** (Docker Desktop en Windows/macOS).
- **Git** con acceso al repositorio.
- Puertos libres: `5432`, `3000`, `5173` (`5678` y `8080` solo si levantas el asistente).

En Windows usa **Git Bash** (los scripts son `.sh`). Docker Desktop debe estar iniciado
antes de continuar.

---

## 5. Cómo clonar el repositorio

Repositorio vigente del equipo:

```bash
git clone https://github.com/emer404/agrososoft_modulo_inicio_administraccion.git
cd agrososoft_modulo_inicio_administraccion
git checkout emer_dev
```

El repositorio original (`git remote origin` → `https://github.com/DianaS-dot/Bd_AgroSoft.git`)
se conserva como referencia histórica. Un clon del repositorio nuevo trae el mismo remoto
con el nombre `origin`:

```bash
git remote -v
# origin  https://github.com/emer404/agrososoft_modulo_inicio_administraccion.git
```

Estructura esperada al terminar: `backend/`, `frontend/`, `N8N/`, `scripts/` y este
`README.md`.

---

## 6. Cómo instalar dependencias

Opción rápida (hace todo: dependencias, `.env` y base de datos):

```bash
./scripts/setup-dev.sh
```

Instalación manual, equivalente:

```bash
cd backend  && npm ci
cd ../frontend && npm ci
```

`npm ci` respeta el lockfile, que es lo que garantiza que todos instalen las mismas
versiones. No uses `npm install` para actualizar dependencias sin acordarlo con el equipo.

---

## 7. Configuración compartida del equipo

Estos son los valores comunes. **No los cambies en tu equipo**: si algo no encaja, revisa
la sección 15 (errores frecuentes) antes de modificar archivos.

| Elemento | Valor compartido | Dónde está definido |
| --- | --- | --- |
| Nombre del proyecto Compose | `agrosoft` | `backend/docker-compose.yml` |
| Servicio Docker | `postgres` | `backend/docker-compose.yml` |
| Nombre del contenedor | `postgres_agrosoft` | `POSTGRES_CONTAINER_NAME` |
| Imagen | `postgres:16` | `backend/docker-compose.yml` |
| Volumen de datos | `agrosoft_postgres_data` | `backend/docker-compose.yml` |
| Base de datos | `db_agrosoft` | `DB_NAME` |
| Usuario de base | `agrosoft` | `DB_USERNAME` |
| Contraseña de base (dev) | `agrosoft123` | `DB_PASSWORD` |
| Host/puerto de la base | `localhost:5432` | `DB_HOST` / `DB_PORT` |
| Puerto del backend | `3000` | `PORT` |
| Puerto del frontend | `5173` | `frontend/vite.config.ts` |
| URL de la API en el frontend | `http://localhost:3000` | `VITE_API_URL` |
| Nombre de la cookie de sesión | `agrosoft_access_token` | `backend/src/shared/auth/auth-cookie.ts` |
| Vigencia del JWT | `24h` | `JWT_EXPIRES_IN` |
| Vigencia con «Recordarme» | `30d` | `JWT_REMEMBER_EXPIRES_IN` |
| Rol por defecto del registro | `2` (`USER`) | `DEFAULT_ROL_ID` |
| Webhook del asistente | `http://localhost:5678/webhook/agrosoft-preguntar` | `N8N_WEBHOOK_URL` |
| Zona horaria de la base | `America/Bogota` | `TZ` en compose |

La contraseña `agrosoft123` es la de **desarrollo local** y está en el repositorio a
propósito: es la que crea el contenedor. No se reutiliza en ningún otro entorno.

**CORS**: el backend solo acepta peticiones con cookie desde
`http://localhost:3000`, `http://localhost:5173`, `5174`, `5175` y `http://localhost:36869`
(`backend/src/main.ts`). Si tu frontend queda en otro puerto, el login fallará con error de
CORS.

### Valores que dependen de tu equipo

| Situación | Qué hacer sin cambiar la configuración general |
| --- | --- |
| El puerto `5432` ya está ocupado (otro PostgreSQL local) | Detén ese servicio (`sudo systemctl stop postgresql`, o ciérralo en pgAdmin/DBeaver). No cambies `DB_PORT`, porque el `.env` de todos asume `5432`. |
| El puerto `3000` está ocupado | Libera el puerto (`lsof -i :3000`, en Windows `netstat -ano | findstr :3000`). `PORT` se mantiene en `3000` porque el frontend apunta ahí. |
| El puerto `5173` está ocupado | Vite intentará `5174`/`5175`, que también están permitidos por CORS. Evita ir más allá de `5175`. |
| Windows/macOS con Docker Desktop | Nada especial: `localhost:5432` funciona igual. Los scripts requieren Git Bash. |
| WSL2 | Ejecuta todo dentro de WSL (Docker Desktop con integración WSL) para que `localhost` sea el mismo entre backend y contenedor. |
| Ya tienes un contenedor `postgres_agrosoft` de otra copia del proyecto | Detén y elimina ese contenedor (`docker rm -f postgres_agrosoft`) solo si no tiene datos que necesites; los datos de un contenedor previo viven en otro volumen y no se mezclan con `agrosoft_postgres_data`. |

---

## 8. Cómo configurar las variables de entorno

### Backend

```bash
cp backend/.env.example backend/.env
```

`backend/.env` **no se sube a GitHub** (lo excluye `.gitignore`). Contenido mínimo y común:

```ini
# Base de datos
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=agrosoft
DB_PASSWORD=agrosoft123
DB_NAME=db_agrosoft

# Servidor
PORT=3000

# JWT
JWT_SECRET=<secreto del equipo o generado en local>
JWT_EXPIRES_IN=24h
JWT_REMEMBER_EXPIRES_IN=30d

# Cookie de sesión
COOKIE_SECURE=false
COOKIE_SAMESITE=lax

# Rol del registro publico
DEFAULT_ROL_ID=2

# SMTP (opcional en desarrollo)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
EMAIL_FROM="AgroSoft <tu-correo@gmail.com>"

# Asistente n8n
N8N_WEBHOOK_URL=http://localhost:5678/webhook/agrosoft-preguntar

# Docker
POSTGRES_CONTAINER_NAME=postgres_agrosoft
```

`backend/src/main.ts` valida al arrancar que existan `DB_HOST`, `DB_PORT`, `DB_USERNAME`,
`DB_PASSWORD`, `DB_NAME` y `JWT_SECRET`; si falta alguna, el proceso termina con un mensaje
indicando cuál.

Si `./scripts/setup-dev.sh` creó el `.env`, ya trae un `JWT_SECRET` aleatorio. Si el equipo
decide usar **un mismo secreto** (para que una sesión emitida por el backend de un integrante
sirva en el de otro), reemplaza ese valor por el que se distribuye por el canal privado.

### Frontend

Es opcional; sin archivo, el frontend usa `http://localhost:3000`.

```bash
cp frontend/.env.example frontend/.env.local
```

```ini
VITE_API_URL=http://localhost:3000
```

Vite solo expone variables con prefijo `VITE_`, y `frontend/.gitignore` excluye `.env` y
`.env.*` (salvo la plantilla).

### SMTP en desarrollo

- **Sin** `SMTP_USER`/`SMTP_PASS`: el backend no envía correos y, fuera de producción,
  escribe el código en la consola (`[DEV] Código VERIFICACION para ...: 123456`). Es la
  forma más rápida de probar registro y recuperación.
- **Con** credenciales SMTP del equipo: el correo se envía de verdad. Usa una contraseña de
  aplicación de Gmail (16 caracteres), no la contraseña de la cuenta.
- En producción (`NODE_ENV=production`) sin SMTP configurado, el endpoint responde `503`
  en lugar de fallar en silencio.

### Cómo distribuir los secretos

No se pegan en issues, commits, capturas ni grupos públicos. Canales válidos: gestor de
contraseñas del equipo (Bitwarden/1Password) o el documento privado acordado. Ver la lista
completa en la sección 17.

---

## 9. Cómo levantar Docker

```bash
cd backend
docker compose up -d
docker compose ps          # el servicio debe aparecer como healthy
docker compose logs -f postgres
```

El compose fija `name: agrosoft`, por lo que el contenedor y el volumen se llaman igual en
todas las máquinas (`postgres_agrosoft` y `agrosoft_postgres_data`) sin importar en qué
carpeta clonaste el repo.

Servicios levantados:

| Servicio | Contenedor | Puerto en el host | Para qué |
| --- | --- | --- | --- |
| `postgres` | `postgres_agrosoft` | `5432` | Base `db_agrosoft` del backend |

Comandos habituales:

```bash
docker compose stop        # detiene sin perder datos
docker compose up -d       # vuelve a levantar
docker compose down        # elimina el contenedor, CONSERVA el volumen
docker compose down -v     # elimina también el volumen (BORRA los datos locales)
docker exec -it postgres_agrosoft psql -U agrosoft -d db_agrosoft
```

### Asistente n8n (opcional)

```bash
cd N8N
docker compose up -d
```

Publica n8n en `http://localhost:5678` y Evolution API en `http://localhost:8080`; su
PostgreSQL (`pgvector`) y Redis quedan **solo dentro de la red Docker**, sin publicar el
puerto `5432`, para no chocar con `postgres_agrosoft`. El túnel de ngrok se define en
`N8N/ngrok.yml` y requiere el authtoken de ngrok del equipo (secreto).

Sin este stack el backend funciona igual: el chat del asistente responde `502` con el
mensaje «El asistente no está disponible en este momento».

---

## 10. Cómo inicializar las bases de datos

El esquema está versionado en `backend/db/schema.sql` (27 tablas) y los roles base en
`backend/db/seed.sql`. **PostgreSQL los ejecuta automáticamente la primera vez que se crea
el volumen**, así que en una instalación nueva no hay que hacer nada más:

```bash
cd backend && docker compose up -d     # crea db_agrosoft + 27 tablas + roles 1-3
```

Verifica:

```bash
docker exec postgres_agrosoft psql -U agrosoft -d db_agrosoft -Atc \
  "select count(*) from pg_tables where schemaname='public';"   # 27
docker exec postgres_agrosoft psql -U agrosoft -d db_agrosoft -Atc \
  "select id, nombre from roles order by id;"                   # 1 ADMIN, 2 USER, 3 OPERATOR
```

Las tablas son: `usuarios`, `roles`, `permisos`, `rol_permisos`, `usuarios_permisos`,
`email_codes`, `insumos`, `almacenes`, `categorias`, `proveedores`, `movimientos_insumos`, `actividades_insumos_reserva`, `actividades_insumos_uso`, `clientes`,
`productos_agro`, `lotes_produccion`, `movimientos_produccion`, `ventas`, `ventas_detalles`,
`facturas`, `pagos`, `actividades`, `actividad_historial`, `actividades_evidencias`,
`actividades_herramientas`, `actividades_responsables`, `actividades_servicios`.

### Aplicarlo manualmente

Si ya tienes un contenedor con el volumen vacío creado antes de este cambio, o tu propia base
local:

```bash
psql -h localhost -p 5432 -U agrosoft -d db_agrosoft -f backend/db/schema.sql
psql -h localhost -p 5432 -U agrosoft -d db_agrosoft -f backend/db/seed.sql
```

Ambos comandos son seguros sobre una base vacía. `seed.sql` es idempotente (no duplica roles
ni sobrescribe nombres); `schema.sql` fallaría con «ya existe» si las tablas ya están creadas,
que es la señal de que no hace falta ejecutarlo.

### Migraciones sobre una base existente

Los cambios de esquema posteriores van en `backend/db/migraciones/` (también incluidos en
`schema.sql` para instalaciones nuevas). Son idempotentes: se pueden ejecutar varias veces.

```bash
# Módulo de venta de perritos: tablas perritos y ventas_perritos
docker exec -i postgres_agrosoft psql -U agrosoft -d db_agrosoft \
  < backend/db/migraciones/001_perritos.sql
```

### Bases creadas antes de versionar el esquema

Para bases que ya tienen tablas parciales existían los helpers de `backend/scripts/`
(`crear-tablas-ventas.js`, `crear-tablas-actividades.js`,
`add-email-codes-intentos-fallidos.js`). Leen `backend/dist` y `backend/.env`, así que
requieren `npm run build` antes de ejecutarse:

```bash
cd backend && npm run build && node scripts/crear-tablas-ventas.js
```

No los uses en instalaciones nuevas: `schema.sql` ya contiene todo.

> **Nunca** ejecutes `docker compose down -v` ni `DROP DATABASE` sobre una base con datos que
> necesites. En este repo no hay migraciones automáticas, así que no hay nada que borre datos
> por sí solo.

---

## 11. Cómo ejecutar el backend

```bash
cd backend
npm run start:dev        # NestJS en modo watch → http://localhost:3000
```

Otros comandos:

| Comando | Para qué |
| --- | --- |
| `npm run start:dev` | Desarrollo con recarga automática |
| `npm run build` | Compila a `dist/` |
| `npm run start:prod` | Ejecuta `dist/main` |
| `npm run lint` | ESLint con autofix |
| `npm test` | Pruebas unitarias (Jest) |

Al arrancar deben aparecer los módulos inicializados (`TypeOrmCoreModule`,
`JwtModule`, `EmailModule`, …) y `Mapped {/login, POST}`. Si el proceso termina de
inmediato, revisa el mensaje de variables de entorno faltantes.

Endpoints públicos principales:

| Método | Ruta | Uso |
| --- | --- | --- |
| `POST` | `/login` | Inicio de sesión (cookie `agrosoft_access_token`) |
| `POST` | `/login/logout` | Cierre de sesión |
| `POST` | `/usuarios` | Registro público (rol `DEFAULT_ROL_ID`) |
| `POST` | `/email-codes` | Envía código `VERIFICACION` o `RECUPERACION` |
| `POST` | `/email-codes/verificar` | Valida el código de 6 dígitos |
| `POST` | `/usuarios/restablecer-password` | Cambia la contraseña con token de recuperación |

El resto de endpoints exigen la cookie de sesión (`JwtAuthGuard` global).

---

## 12. Cómo ejecutar el frontend

```bash
cd frontend
npm run dev              # Vite → http://localhost:5173
```

Rutas disponibles (por hash):

| URL | Pantalla |
| --- | --- |
| `http://localhost:5173/#login` | Inicio de sesión |
| `#crear-cuenta` | Registro |
| `#verificar-codigo` | Verificación del correo |
| `#recuperar-contrasena` / `#actualizar-contrasena` | Recuperación de contraseña |
| `#inventario` | Inventario (requiere sesión) |

`npm run build` genera `frontend/dist` y `npm run preview` sirve esa compilación.

### Crear un usuario de prueba

1. Abre `http://localhost:5173/#crear-cuenta` y registra una cuenta (contraseña ≥ 8
   caracteres).
2. Solicita el código de verificación. Si no hay SMTP configurado, cópialo de la consola del
   backend (`[DEV] Código VERIFICACION para ...`); si sí lo hay, revisa el correo de la
   cuenta `SMTP_USER`.
3. Verifica el código e inicia sesión.

Mientras el correo no esté verificado, `/login` responde `403` «Debes confirmar tu correo
electrónico antes de iniciar sesión».

---

## 13. Puertos y direcciones de acceso

| Qué | Dirección |
| --- | --- |
| Frontend (Vite) | http://localhost:5173 |
| Backend (API) | http://localhost:3000 |
| PostgreSQL | `localhost:5432` — base `db_agrosoft`, usuario `agrosoft` |
| n8n (opcional) | http://localhost:5678 |
| Evolution API (opcional) | http://localhost:8080 |
| ngrok del asistente | `https://dealer-march-marital.ngrok-free.dev` |

Herramientas gráficas: host `localhost`, puerto `5432`, base `db_agrosoft`, usuario
`agrosoft`, contraseña `agrosoft123`.

---

## 14. Cómo verificar que todos los servicios funcionan

Comprobación automática (no modifica nada):

```bash
./scripts/check-dev.sh
```

Revisa: contenedor `postgres_agrosoft` en marcha, conexión a `db_agrosoft`, 27 tablas, roles
base, API respondiendo en `/login` y Vite en `5173`.

Comprobación manual:

```bash
# 1. Contenedor y base
docker ps --filter name=postgres_agrosoft
docker exec postgres_agrosoft pg_isready -U agrosoft -d db_agrosoft

# 2. Backend (401 = está arriba y rechaza credenciales inválidas, como se espera)
curl -o /dev/null -w '%{http_code}\n' -X POST http://localhost:3000/login \
  -H 'Content-Type: application/json' \
  -d '{"correo":"verificacion@example.com","password":"no-es-una-clave"}'

# 3. Frontend
curl -o /dev/null -w '%{http_code}\n' http://localhost:5173
```

El flujo completo (registro → código → verificación → login) se validó contra este mismo
esquema: `POST /usuarios` → `201` con `rolId: 2`, `POST /email-codes/verificar` → `200`,
`POST /login` → `200` con `usuario` y cookie de sesión.

---

## 15. Errores frecuentes

| Síntoma | Causa y solución |
| --- | --- |
| `Error: connect ECONNREFUSED 127.0.0.1:5432` | El contenedor no está arriba. `cd backend && docker compose up -d` y espera `healthy`. |
| `password authentication failed for user "agrosoft"` | `DB_PASSWORD` distinto de `agrosoft123`, o el volumen se creó con otra contraseña. Revisa `backend/.env`; si el volumen es viejo, `docker compose down -v` **solo si** puedes perder esos datos. |
| `database "db_agrosoft" does not exist` | El contenedor se creó sin `POSTGRES_DB` (volumen antiguo). Verifica `POSTGRES_DB: db_agrosoft` en el compose y recrea el volumen. |
| `relation "usuarios" does not exist` | Base vacía: el esquema no se cargó. Ejecuta `psql ... -f backend/db/schema.sql` y `seed.sql`, o recrea el volumen. |
| `container name "/postgres_agrosoft" is already in use` | Tienes un contenedor con ese nombre de otra copia. `docker rm -f postgres_agrosoft` (perderás los datos de ese contenedor, no los del volumen `agrosoft_postgres_data`). |
| `Error: listen EADDRINUSE :::3000` | Otro proceso usa el puerto 3000. Libéralo; no cambies `PORT`, el frontend apunta a ese puerto. |
| `Port 5432 is already allocated` | Hay un PostgreSQL nativo corriendo. Detén ese servicio en lugar de cambiar `DB_PORT`. |
| Login devuelve `403` «Debes confirmar tu correo electrónico» | Falta el paso de verificación: pide el código (`POST /email-codes`) y valídalo (`POST /email-codes/verificar`). |
| Login devuelve `429` | Límite de 10 intentos por IP cada 15 minutos (y bloqueo progresivo por correo). Espera la ventana o usa otra cuenta. |
| El navegador no guarda la sesión / `401` tras el login | Cookie no enviada: el frontend debe usar `withCredentials` (ya está en `axiosConfig.ts`), el origen debe ser `http://localhost:5173` y `COOKIE_SECURE` debe ser `false` en local. |
| Error de CORS en la consola | El frontend está en un puerto no permitido. Vuelve a `5173` (o `5174`/`5175`). |
| `Faltan las siguientes variables de entorno requeridas` | No existe `backend/.env` o le faltan `DB_*`/`JWT_SECRET`. `cp backend/.env.example backend/.env`. |
| No llega el correo con el código | Sin SMTP el código aparece en la consola del backend. Con SMTP, usa contraseña de aplicación y que `EMAIL_FROM` sea una dirección permitida por el proveedor. |
| El asistente responde `502` | n8n no está levantado o el workflow no está importado: `cd N8N && docker compose up -d` y revisa `N8N_WEBHOOK_URL`. |
| `npm ci` falla por dependencias | Estás en otra versión de Node (necesitas ≥ 22) o el lockfile cambió sin querer. `git checkout -- */package-lock.json` y repite. |
| Cambios en `schema.sql` sin efecto | Los scripts de `docker-entrypoint-initdb.d` solo se ejecutan con el volumen vacío; aplícalos a mano o recrea el volumen. |

---

## 16. Cómo trabajar con Git y compartir cambios

- Rama de integración del equipo: `emer_dev` (remoto `origin`).
- Ramas de trabajo por integrante, siguiendo el patrón existente: `diana-dev`, `juan_dev`,
  `felipe_dev`, `sharit-dev`, `Santiago_DEV`, `Valery_dev`.

Flujo recomendado:

```bash
git checkout emer_dev
git pull --rebase origin emer_dev

git checkout -b mi-rama-dev        # una rama por tarea
# ... cambios ...
git add <archivos>
git commit -m "Descripcion breve del cambio"
git push -u origin mi-rama-dev     # y abre el Pull Request hacia emer_dev
```

Buenas prácticas que evitan conflictos en este proyecto:

- **No subas** `backend/.env`, `frontend/.env.local`, `contraseñaycorreo`, `N8N/.env` ni
  `backend/backups/`. El `.gitignore` raíz ya los excluye; si `git status` te los muestra, no
  los agregues.
- **No subas** `node_modules/` ni `dist/`: se regeneran con `npm ci` y `npm run build`.
- Si cambias una variable de entorno, actualiza `backend/.env.example` (valores no sensibles)
  y avisa al equipo por el canal habitual.
- Si necesitas cambiar el esquema, acuerda el cambio y actualiza `backend/db/schema.sql`
  además de tus entidades: los demás cargan el esquema desde ese archivo.
- Antes de pedir revisión: `cd backend && npm run build` y `cd frontend && npm run build`.
- No hagas `git push --force` sobre `emer_dev`.
- Los secretos se comparten por canal privado, nunca en el repositorio ni en un PR.

---

## 17. Configuraciones que se comparten en privado

Estos valores **no** están ni deben estar en el repositorio. Pídelos al responsable del
equipo y guárdalos solo en tu `backend/.env` local:

| Secreto | Variable | Se necesita para |
| --- | --- | --- |
| Secreto JWT compartido (opcional) | `JWT_SECRET` | Validar entre equipos tokens emitidos por el backend de otro integrante |
| Cuenta SMTP | `SMTP_USER` | Enviar códigos de verificación reales |
| Contraseña de aplicación SMTP | `SMTP_PASS` | Autenticar contra el proveedor de correo |
| Remitente autorizado | `EMAIL_FROM` | Que el proveedor no descarte el correo |
| Authtoken de ngrok | `ngrok config add-authtoken <token>` | Exponer n8n con el dominio del equipo |
| Credenciales de n8n / Evolution API | `N8N/.env` (`AUTHENTICATION_API_KEY`, `DATABASE_CONNECTION_URI`, …) | Levantar el asistente completo |
| Respaldos de base con datos reales | `backend/backups/*.dump` | Restaurar datos si hace falta |

Lo que **sí** se comparte por el repositorio: nombres de base y usuario, contraseña de
desarrollo de PostgreSQL, puertos, versiones de dependencias, plantillas `.env.example`,
esquema y roles base.

---

## 18. Resumen de la puesta en marcha

```bash
git clone https://github.com/emer404/agrososoft_modulo_inicio_administraccion.git
cd agrososoft_modulo_inicio_administraccion && git checkout emer_dev
./scripts/setup-dev.sh

# en dos terminales
cd backend  && npm run start:dev
cd frontend && npm run dev

./scripts/check-dev.sh
```

Frontend: http://localhost:5173 — API: http://localhost:3000 — Base: `db_agrosoft` en
`localhost:5432`.
