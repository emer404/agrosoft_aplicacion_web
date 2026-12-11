-- ============================================================================
-- AGROSOFT - Datos base (catalogos minimos) para db_agrosoft
-- ----------------------------------------------------------------------------
-- Solo inserta los 3 roles con los que trabaja la aplicacion. El id 2 es el
-- rol que asigna el registro publico (DEFAULT_ROL_ID=2 del .env).
--
-- Es idempotente: se puede ejecutar sobre una base ya poblada sin duplicar
-- filas ni sobrescribir nombres existentes.
--
-- Uso manual:
--   psql -h localhost -p 5432 -U agrosoft -d db_agrosoft -f backend/db/seed.sql
-- ============================================================================

BEGIN;

INSERT INTO public.roles (id, nombre, descripcion, estado, "createdAt", "updatedAt")
VALUES
  (1, 'ADMIN',    'Administrador del sistema', 'ACTIVO', now(), now()),
  (2, 'USER',     'Usuario estandar asignado por el registro publico', 'ACTIVO', now(), now()),
  (3, 'OPERATOR', 'Operador de campo', 'ACTIVO', now(), now())
ON CONFLICT DO NOTHING;

-- Evita que el siguiente alta por API choque con los ids sembrados arriba.
SELECT setval(
  pg_get_serial_sequence('public.roles', 'id'),
  GREATEST((SELECT COALESCE(MAX(id), 1) FROM public.roles), 1)
);

COMMIT;
