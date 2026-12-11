#!/usr/bin/env bash
# ============================================================================
# AGROSOFT - Preparacion del entorno de desarrollo compartido
# ----------------------------------------------------------------------------
# Deja el proyecto listo para ejecutarse sin editar codigo ni cambiar puertos:
#   1. Verifica herramientas (node, npm, docker)
#   2. Crea backend/.env desde la plantilla si no existe (y genera JWT_SECRET)
#   3. Instala dependencias de backend y frontend
#   4. Levanta PostgreSQL con el esquema y los roles base
#
# Uso:  ./scripts/setup-dev.sh
# No sobrescribe archivos existentes ni toca datos ya cargados.
# ============================================================================
set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$RAIZ"

info() { printf '\033[0;36m==>\033[0m %s\n' "$1"; }
ok()   { printf '\033[0;32m  OK\033[0m %s\n' "$1"; }
fail() { printf '\033[0;31mERROR\033[0m %s\n' "$1" >&2; exit 1; }

# ── 1. Herramientas ─────────────────────────────────────────────────────────
info "Verificando herramientas"
command -v node >/dev/null 2>&1 || fail "Node.js no esta instalado (se requiere Node 22 o superior)."
command -v npm  >/dev/null 2>&1 || fail "npm no esta instalado."
command -v docker >/dev/null 2>&1 || fail "Docker no esta instalado. Ver https://docs.docker.com/get-docker/"
docker compose version >/dev/null 2>&1 || fail "Falta el plugin 'docker compose' (Docker Desktop o docker-compose-plugin)."

NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 22 ] || fail "Node $NODE_MAJOR detectado. El equipo usa Node 22 LTS o superior."
ok "node $(node -v) / npm $(npm -v)"
ok "docker $(docker --version | awk '{print $3}' | tr -d ',')"

# ── 2. backend/.env ─────────────────────────────────────────────────────────
info "Configurando backend/.env"
if [ -f backend/.env ]; then
  ok "backend/.env ya existe, no se modifica"
else
  cp backend/.env.example backend/.env
  if command -v openssl >/dev/null 2>&1; then
    SECRETO="$(openssl rand -base64 48 | tr -d '\n')"
  else
    SECRETO="$(node -e 'console.log(require("crypto").randomBytes(48).toString("base64"))')"
  fi
  # Se reemplaza solo la linea del secreto (no se inventa ni se reutiliza otro).
  node -e '
    const fs = require("fs");
    const p = "backend/.env";
    const secreto = process.argv[1];
    const salida = fs.readFileSync(p, "utf8").replace(/^JWT_SECRET=.*$/m, "JWT_SECRET=" + secreto);
    fs.writeFileSync(p, salida);
  ' "$SECRETO"
  ok "backend/.env creado (JWT_SECRET generado para este equipo)"
  echo "     Si el equipo comparte un JWT_SECRET comun, reemplaza el valor por el"
  echo "     que se distribuye por el canal privado."
fi

# ── 3. Dependencias ─────────────────────────────────────────────────────────
info "Instalando dependencias del backend"
(cd backend && npm ci)
ok "backend/node_modules listo"

info "Instalando dependencias del frontend"
(cd frontend && npm ci)
ok "frontend/node_modules listo"

# ── 4. Base de datos ────────────────────────────────────────────────────────
info "Levantando PostgreSQL (contenedor postgres_agrosoft)"
(cd backend && docker compose up -d)
ok "contenedor iniciado"

info "Esperando a que PostgreSQL acepte conexiones"
for _ in $(seq 1 30); do
  if docker exec postgres_agrosoft pg_isready -U agrosoft -d db_agrosoft >/dev/null 2>&1; then
    break
  fi
  sleep 1
done
docker exec postgres_agrosoft pg_isready -U agrosoft -d db_agrosoft >/dev/null 2>&1 \
  || fail "PostgreSQL no respondio. Revisa: cd backend && docker compose logs postgres"

TABLAS="$(docker exec postgres_agrosoft psql -U agrosoft -d db_agrosoft -Atc \
  "select count(*) from pg_tables where schemaname='public';")"
[ "$TABLAS" -ge 27 ] || fail "La base tiene $TABLAS tablas (se esperaban 27). Revisa el volumen: docker compose logs postgres"
ok "base db_agrosoft lista ($TABLAS tablas)"

cat <<'FIN'

Entorno listo. Siguientes pasos (en dos terminales):

  cd backend  && npm run start:dev     # API en http://localhost:3000
  cd frontend && npm run dev           # App en http://localhost:5173

Comprueba todo con:  ./scripts/check-dev.sh
FIN
