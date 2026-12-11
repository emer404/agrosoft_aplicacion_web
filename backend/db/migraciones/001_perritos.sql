-- ============================================================================
-- AGROSOFT - Módulo de venta de perritos
-- ----------------------------------------------------------------------------
-- Crea las tablas `perritos` y `ventas_perritos`. Es idempotente: se puede
-- ejecutar sobre una base existente sin borrar datos.
--
--   docker exec -i postgres_agrosoft psql -U agrosoft -d db_agrosoft \
--     < backend/db/migraciones/001_perritos.sql
--
-- En una instalación nueva no hace falta: schema.sql ya incluye estas tablas.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.perritos (
    id serial PRIMARY KEY,
    nombre character varying(80) NOT NULL,
    raza character varying(80) NOT NULL,
    sexo character varying(10) NOT NULL,
    fecha_nacimiento date NOT NULL,
    color character varying(60),
    peso_kg numeric(5,2),
    vacunado boolean DEFAULT false NOT NULL,
    desparasitado boolean DEFAULT false NOT NULL,
    microchip character varying(15),
    precio numeric(12,2) NOT NULL,
    estado character varying(20) DEFAULT 'Disponible' NOT NULL,
    descripcion text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone,
    CONSTRAINT ck_perritos_sexo CHECK (sexo IN ('Macho', 'Hembra')),
    CONSTRAINT ck_perritos_estado CHECK (estado IN ('Disponible', 'Reservado', 'Vendido')),
    CONSTRAINT ck_perritos_precio CHECK (precio >= 0),
    CONSTRAINT ck_perritos_peso CHECK (peso_kg IS NULL OR peso_kg > 0)
);

-- Un microchip identifica a un solo perrito (entre los no eliminados).
CREATE UNIQUE INDEX IF NOT EXISTS ux_perritos_microchip
    ON public.perritos (microchip)
    WHERE microchip IS NOT NULL AND deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS ix_perritos_estado ON public.perritos (estado);

CREATE TABLE IF NOT EXISTS public.ventas_perritos (
    id serial PRIMARY KEY,
    perrito_id integer NOT NULL REFERENCES public.perritos(id),
    comprador_nombre character varying(120) NOT NULL,
    comprador_documento character varying(30) NOT NULL,
    comprador_telefono character varying(30),
    comprador_correo character varying(120),
    precio_venta numeric(12,2) NOT NULL,
    metodo_pago character varying(20) NOT NULL,
    observaciones text,
    fecha_venta timestamp with time zone DEFAULT now() NOT NULL,
    usuario_id integer NOT NULL REFERENCES public.usuarios(id),
    estado character varying(20) DEFAULT 'Completada' NOT NULL,
    motivo_anulacion text,
    anulada_por_usuario_id integer REFERENCES public.usuarios(id),
    fecha_anulacion timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_ventas_perritos_precio CHECK (precio_venta >= 0),
    CONSTRAINT ck_ventas_perritos_metodo CHECK (metodo_pago IN ('Efectivo', 'Transferencia', 'Tarjeta')),
    CONSTRAINT ck_ventas_perritos_estado CHECK (estado IN ('Completada', 'Anulada'))
);

-- Garantía en la base: un perrito solo puede tener UNA venta vigente,
-- aunque lleguen dos peticiones de venta al mismo tiempo.
CREATE UNIQUE INDEX IF NOT EXISTS ux_ventas_perritos_vigente
    ON public.ventas_perritos (perrito_id)
    WHERE estado = 'Completada';

CREATE INDEX IF NOT EXISTS ix_ventas_perritos_fecha ON public.ventas_perritos (fecha_venta);
