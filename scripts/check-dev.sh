#!/usr/bin/env bash
# ============================================================================
# AGROSOFT - Verificacion del entorno de desarrollo
# ----------------------------------------------------------------------------
# Comprueba, en orden: contenedor de PostgreSQL, conexion a db_agrosoft,
# esquema cargado, backend en el puerto 3000 y frontend en el 5173.
# No modifica nada.
#
# Uso:  ./scripts/check-dev.sh
# ============================================================================
set -uo pipefail

FALLOS=0

ok()   { printf '\033[0;32m  OK\033[0m %s\n' "$1"; }
bad()  { printf '\033[0;31m FALLA\033[0m %s\n' "$1"; FALLOS=$((FALLOS + 1)); }

echo "== PostgreSQL =="
if docker ps --format '{{.Names}}' | grep -qx 'postgres_agrosoft'; then
  ok "contenedor postgres_agrosoft en ejecucion"
  if docker exec postgres_agrosoft pg_isready -U agrosoft -d db_agrosoft >/dev/null 2>&1; then
    ok "db_agrosoft acepta conexiones (agrosoft@localhost:5432)"
  else
    bad "db_agrosoft no acepta conexiones (cd backend && docker compose logs postgres)"
  fi
  TABLAS="$(docker exec postgres_agrosoft psql -U agrosoft -d db_agrosoft -Atc \
    "select count(*) from pg_tables where schemaname='public';" 2>/dev/null || echo 0)"
  if [ "${TABLAS:-0}" -ge 27 ]; then
    ok "esquema cargado ($TABLAS tablas)"
  else
    bad "esquema incompleto ($TABLAS tablas). Ver README: inicializar la base"
  fi
  ROLES="$(docker exec postgres_agrosoft psql -U agrosoft -d db_agrosoft -Atc \
    "select count(*) from roles;" 2>/dev/null || echo 0)"
  if [ "${ROLES:-0}" -ge 3 ]; then
    ok "roles base presentes ($ROLES)"
  else
    bad "faltan roles base. Ejecuta: psql ... -f backend/db/seed.sql"
  fi
else
  bad "el contenedor postgres_agrosoft no esta corriendo (cd backend && docker compose up -d)"
fi

echo "== Backend (http://localhost:3000) =="
CODIGO="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 \
  -X POST http://localhost:3000/login \
  -H 'Content-Type: application/json' \
  -d '{"correo":"verificacion@example.com","password":"no-es-una-clave"}' 2>/dev/null)"
case "$CODIGO" in
  400|401) ok "API responde en /login (HTTP $CODIGO, credenciales rechazadas como se espera)" ;;
  000)     bad "no hay respuesta en el puerto 3000 (cd backend && npm run start:dev)" ;;
  *)       bad "/login respondio HTTP $CODIGO (revisa los logs del backend)" ;;
esac

echo "== Frontend (http://localhost:5173) =="
CODIGO="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 http://localhost:5173 2>/dev/null)"
if [ "$CODIGO" = "200" ]; then
  ok "Vite sirve la app en el puerto 5173"
else
  bad "no hay respuesta en el puerto 5173 (cd frontend && npm run dev)"
fi

echo
if [ "$FALLOS" -eq 0 ]; then
  echo "Todo el entorno esta operativo."
else
  echo "$FALLOS comprobacion(es) fallaron. Revisa la seccion 'Errores frecuentes' del README."
  exit 1
fi
