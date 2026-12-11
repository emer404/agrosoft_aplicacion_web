-- ============================================================================
-- AGROSOFT - Esquema de la base de datos PostgreSQL (db_agrosoft)
-- ----------------------------------------------------------------------------
-- Generado con: pg_dump --schema-only (PostgreSQL 16)
-- Contiene SOLO la estructura (34 tablas, enums, FKs e indices). No incluye
-- datos de usuarios ni credenciales.
--
-- Uso manual (base ya creada y vacia):
--   psql -h localhost -p 5432 -U agrosoft -d db_agrosoft -f backend/db/schema.sql
--
-- Con Docker este archivo se ejecuta automaticamente la primera vez que se
-- crea el volumen (ver backend/docker-compose.yml).
-- ============================================================================

--
-- PostgreSQL database dump
--


-- Dumped from database version 16.13 (Debian 16.13-1.pgdg13+1)
-- Dumped by pg_dump version 16.13 (Debian 16.13-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: movimientos_insumos_tipo_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.movimientos_insumos_tipo_enum AS ENUM (
    'entrada',
    'salida',
    'transferencia',
    'ajuste'
);


--
-- Name: movimientos_produccion_tipo_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.movimientos_produccion_tipo_enum AS ENUM (
    'SALIDA_VENTA',
    'ENTRADA_ANULACION',
    'AJUSTE_MANUAL_ENTRADA',
    'AJUSTE_MANUAL_SALIDA'
);


--
-- Name: pagos_metodo_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.pagos_metodo_enum AS ENUM (
    'EFECTIVO',
    'TRANSFERENCIA',
    'TARJETA',
    'CHEQUE',
    'OTRO'
);


--
-- Name: ventas_estado_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.ventas_estado_enum AS ENUM (
    'ACTIVA',
    'ANULADA'
);


SET default_table_access_method = heap;

--
-- Name: actividad_historial; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.actividad_historial (
    id_actividad_historial integer NOT NULL,
    id_actividad integer NOT NULL,
    accion character varying NOT NULL,
    estado_anterior character varying,
    estado_nuevo character varying,
    id_usuario integer NOT NULL,
    observaciones text,
    fecha_registro timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: actividad_historial_id_actividad_historial_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.actividad_historial_id_actividad_historial_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: actividad_historial_id_actividad_historial_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.actividad_historial_id_actividad_historial_seq OWNED BY public.actividad_historial.id_actividad_historial;


--
-- Name: actividades; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.actividades (
    id_actividad integer NOT NULL,
    titulo character varying NOT NULL,
    descripcion text,
    tipo_actividad character varying NOT NULL,
    estado character varying DEFAULT 'pendiente'::character varying NOT NULL,
    prioridad character varying DEFAULT 'media'::character varying NOT NULL,
    fecha_programada date,
    fecha_inicio date,
    fecha_fin date,
    id_cultivo_real integer,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
    fecha_actualizacion timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: actividades_evidencias; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.actividades_evidencias (
    id_actividad_evidencia integer NOT NULL,
    id_actividad integer NOT NULL,
    tipo_evidencia character varying NOT NULL,
    archivo_url character varying NOT NULL,
    descripcion text,
    observaciones character varying,
    fecha_registro timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: actividades_evidencias_id_actividad_evidencia_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.actividades_evidencias_id_actividad_evidencia_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: actividades_evidencias_id_actividad_evidencia_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.actividades_evidencias_id_actividad_evidencia_seq OWNED BY public.actividades_evidencias.id_actividad_evidencia;


--
-- Name: actividades_herramientas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.actividades_herramientas (
    id_actividad_herramienta integer NOT NULL,
    id_actividad integer NOT NULL,
    nombre_herramienta character varying NOT NULL,
    cantidad integer DEFAULT 1 NOT NULL,
    unidad_medida character varying,
    estado_uso character varying,
    observaciones text
);


--
-- Name: actividades_herramientas_id_actividad_herramienta_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.actividades_herramientas_id_actividad_herramienta_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: actividades_herramientas_id_actividad_herramienta_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.actividades_herramientas_id_actividad_herramienta_seq OWNED BY public.actividades_herramientas.id_actividad_herramienta;


--
-- Name: actividades_id_actividad_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.actividades_id_actividad_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: actividades_id_actividad_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.actividades_id_actividad_seq OWNED BY public.actividades.id_actividad;


--
-- Name: actividades_insumos_reserva; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.actividades_insumos_reserva (
    id integer NOT NULL,
    "actividadId" integer NOT NULL,
    "insumoId" integer NOT NULL,
    "cantidadReservada" double precision NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);


--
-- Name: actividades_insumos_reserva_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.actividades_insumos_reserva_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: actividades_insumos_reserva_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.actividades_insumos_reserva_id_seq OWNED BY public.actividades_insumos_reserva.id;


--
-- Name: actividades_insumos_uso; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.actividades_insumos_uso (
    id integer NOT NULL,
    "actividadId" integer NOT NULL,
    "insumoId" integer NOT NULL,
    "cantidadUsada" double precision NOT NULL,
    "costoUnitarioUso" double precision NOT NULL,
    "costoTotal" double precision NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);


--
-- Name: actividades_insumos_uso_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.actividades_insumos_uso_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: actividades_insumos_uso_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.actividades_insumos_uso_id_seq OWNED BY public.actividades_insumos_uso.id;


--
-- Name: actividades_responsables; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.actividades_responsables (
    id_actividad_responsable integer NOT NULL,
    id_actividad integer NOT NULL,
    id_usuario integer NOT NULL,
    rol character varying,
    estado_asignacion character varying DEFAULT 'asignado'::character varying NOT NULL
);


--
-- Name: actividades_responsables_id_actividad_responsable_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.actividades_responsables_id_actividad_responsable_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: actividades_responsables_id_actividad_responsable_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.actividades_responsables_id_actividad_responsable_seq OWNED BY public.actividades_responsables.id_actividad_responsable;


--
-- Name: actividades_servicios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.actividades_servicios (
    id_actividad_servicio integer NOT NULL,
    id_actividad integer NOT NULL,
    nombre_servicio character varying NOT NULL,
    descripcion text,
    costo numeric(10,2) DEFAULT '0'::numeric NOT NULL,
    proveedor character varying
);


--
-- Name: actividades_servicios_id_actividad_servicio_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.actividades_servicios_id_actividad_servicio_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: actividades_servicios_id_actividad_servicio_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.actividades_servicios_id_actividad_servicio_seq OWNED BY public.actividades_servicios.id_actividad_servicio;


--
-- Name: almacenes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.almacenes (
    id integer NOT NULL,
    nombre character varying(255) NOT NULL,
    descripcion text,
    ubicacion character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);


--
-- Name: almacenes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.almacenes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: almacenes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.almacenes_id_seq OWNED BY public.almacenes.id;


--
-- Name: categorias; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categorias (
    id integer NOT NULL,
    nombre character varying NOT NULL,
    descripcion character varying NOT NULL,
    "tipoInsumo" character varying NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp without time zone
);


--
-- Name: categorias_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.categorias_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: categorias_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.categorias_id_seq OWNED BY public.categorias.id;


--
-- Name: clientes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.clientes (
    id integer NOT NULL,
    nombre character varying NOT NULL,
    identificacion character varying NOT NULL,
    telefono character varying,
    email character varying,
    direccion text,
    notas text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);


--
-- Name: clientes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.clientes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: clientes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.clientes_id_seq OWNED BY public.clientes.id;


--
-- Name: email_codes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.email_codes (
    id integer NOT NULL,
    "usuarioId" integer NOT NULL,
    correo character varying(255),
    code character varying(6) NOT NULL,
    tipo character varying(20) NOT NULL,
    "expiresAt" timestamp without time zone NOT NULL,
    "usedAt" timestamp without time zone,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp without time zone,
    "intentosFallidos" integer DEFAULT 0 NOT NULL
);


--
-- Name: email_codes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.email_codes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: email_codes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.email_codes_id_seq OWNED BY public.email_codes.id;


--
-- Name: facturas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.facturas (
    id integer NOT NULL,
    venta_id integer NOT NULL,
    numero character varying NOT NULL,
    prefijo character varying,
    fecha_emision timestamp without time zone NOT NULL,
    vencimiento timestamp without time zone,
    qr_url text,
    pdf_url text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);


--
-- Name: facturas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.facturas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: facturas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.facturas_id_seq OWNED BY public.facturas.id;


--
-- Name: insumos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.insumos (
    id integer NOT NULL,
    descripcion text,
    "unidadUso" character varying NOT NULL,
    "stockUso" double precision DEFAULT '0'::double precision NOT NULL,
    "costoUnitario" numeric(10,2) NOT NULL,
    "almacenId" integer,
    "proveedorId" integer,
    "categoriaId" integer,
    estado character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone,
    nombre character varying(255) NOT NULL
);


--
-- Name: insumos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.insumos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: insumos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.insumos_id_seq OWNED BY public.insumos.id;


--
-- Name: lotes_produccion; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lotes_produccion (
    id integer NOT NULL,
    producto_agro_id integer NOT NULL,
    cultivo_id integer NOT NULL,
    lote_id integer NOT NULL,
    sub_lote_id integer,
    actividad_cosecha_id integer,
    calidad character varying,
    cantidad_kg numeric(12,2) NOT NULL,
    stock_disponible_kg numeric(12,2) NOT NULL,
    costo_unitario_kg numeric(12,2) NOT NULL,
    costo_total numeric(12,2) NOT NULL,
    precio_sugerido_kg numeric(12,2),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);


--
-- Name: lotes_produccion_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.lotes_produccion_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: lotes_produccion_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.lotes_produccion_id_seq OWNED BY public.lotes_produccion.id;


--
-- Name: movimientos_insumos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.movimientos_insumos (
    id integer NOT NULL,
    "insumoId" integer NOT NULL,
    tipo public.movimientos_insumos_tipo_enum NOT NULL,
    "cantidadPresentacion" double precision NOT NULL,
    "cantidadUso" double precision NOT NULL,
    "costoUnitarioPresentacion" double precision NOT NULL,
    "costoUnitarioUso" double precision NOT NULL,
    "costoTotal" double precision NOT NULL,
    "valorInventarioResultante" double precision NOT NULL,
    descripcion text,
    "actividadId" integer,
    "usuarioId" integer NOT NULL,
    "almacenOrigenId" integer,
    "almacenDestinoId" integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);


--
-- Name: movimientos_insumos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.movimientos_insumos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: movimientos_insumos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.movimientos_insumos_id_seq OWNED BY public.movimientos_insumos.id;


--
-- Name: movimientos_produccion; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.movimientos_produccion (
    id integer NOT NULL,
    lote_produccion_id integer NOT NULL,
    tipo public.movimientos_produccion_tipo_enum NOT NULL,
    cantidad_kg numeric(12,2) NOT NULL,
    costo_unitario_kg numeric(12,2) NOT NULL,
    costo_total numeric(12,2) NOT NULL,
    venta_id integer,
    descripcion text,
    usuario_id integer NOT NULL,
    fecha timestamp without time zone NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: movimientos_produccion_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.movimientos_produccion_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: movimientos_produccion_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.movimientos_produccion_id_seq OWNED BY public.movimientos_produccion.id;


--
-- Name: pagos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pagos (
    id integer NOT NULL,
    venta_id integer NOT NULL,
    metodo public.pagos_metodo_enum NOT NULL,
    monto numeric(12,2) NOT NULL,
    moneda character varying(10) NOT NULL,
    referencia character varying,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: pagos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pagos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pagos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pagos_id_seq OWNED BY public.pagos.id;


--
-- Name: permisos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.permisos (
    id integer NOT NULL,
    nombre character varying NOT NULL,
    descripcion character varying NOT NULL,
    estado character varying NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp without time zone
);


--
-- Name: permisos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.permisos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: permisos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.permisos_id_seq OWNED BY public.permisos.id;


--
-- Name: productos_agro; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.productos_agro (
    id integer NOT NULL,
    nombre character varying NOT NULL,
    unidad_base character varying NOT NULL,
    descripcion text,
    imagen text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);


--
-- Name: productos_agro_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.productos_agro_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: productos_agro_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.productos_agro_id_seq OWNED BY public.productos_agro.id;


--
-- Name: proveedores; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.proveedores (
    id integer NOT NULL,
    nombre character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);


--
-- Name: proveedores_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.proveedores_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: proveedores_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.proveedores_id_seq OWNED BY public.proveedores.id;


--
-- Name: rol_permisos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rol_permisos (
    id integer NOT NULL,
    "rolId" integer NOT NULL,
    "permisoId" integer NOT NULL,
    estado character varying NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp without time zone
);


--
-- Name: rol_permisos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.rol_permisos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: rol_permisos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.rol_permisos_id_seq OWNED BY public.rol_permisos.id;


--
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    nombre character varying NOT NULL,
    descripcion character varying NOT NULL,
    estado character varying NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp without time zone
);


--
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    nombre character varying NOT NULL,
    apellido character varying NOT NULL,
    identificacion character varying NOT NULL,
    "idFicha" character varying NOT NULL,
    "programaFormacionId" integer NOT NULL,
    telefono character varying NOT NULL,
    correo character varying NOT NULL,
    "passwordHash" character varying NOT NULL,
    "emailVerifiedAt" timestamp without time zone,
    estado character varying NOT NULL,
    "lastLoginAt" timestamp without time zone,
    "avatarUrl" character varying,
    "rolId" integer NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);


--
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- Name: usuarios_permisos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuarios_permisos (
    id integer NOT NULL,
    "usuarioId" integer NOT NULL,
    "permisoId" integer NOT NULL,
    estado character varying NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp without time zone
);


--
-- Name: usuarios_permisos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuarios_permisos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: usuarios_permisos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuarios_permisos_id_seq OWNED BY public.usuarios_permisos.id;


--
-- Name: ventas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ventas (
    id integer NOT NULL,
    cliente_id integer NOT NULL,
    fecha timestamp without time zone NOT NULL,
    subtotal numeric(12,2) NOT NULL,
    impuestos numeric(12,2) NOT NULL,
    descuento numeric(12,2) NOT NULL,
    total numeric(12,2) NOT NULL,
    estado public.ventas_estado_enum DEFAULT 'ACTIVA'::public.ventas_estado_enum NOT NULL,
    usuario_id integer NOT NULL,
    anulada_por_usuario_id integer,
    fecha_anulacion timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: ventas_detalles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ventas_detalles (
    id integer NOT NULL,
    venta_id integer NOT NULL,
    producto_agro_id integer NOT NULL,
    lote_produccion_id integer NOT NULL,
    cultivo_id integer NOT NULL,
    cantidad_kg numeric(12,2) NOT NULL,
    precio_unitario_kg numeric(12,2) NOT NULL,
    precio_total numeric(12,2) NOT NULL,
    costo_unitario_kg numeric(12,2) NOT NULL,
    costo_total numeric(12,2) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: ventas_detalles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ventas_detalles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ventas_detalles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ventas_detalles_id_seq OWNED BY public.ventas_detalles.id;


--
-- Name: ventas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ventas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ventas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ventas_id_seq OWNED BY public.ventas.id;


--
-- Name: actividad_historial id_actividad_historial; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividad_historial ALTER COLUMN id_actividad_historial SET DEFAULT nextval('public.actividad_historial_id_actividad_historial_seq'::regclass);


--
-- Name: actividades id_actividad; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades ALTER COLUMN id_actividad SET DEFAULT nextval('public.actividades_id_actividad_seq'::regclass);


--
-- Name: actividades_evidencias id_actividad_evidencia; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_evidencias ALTER COLUMN id_actividad_evidencia SET DEFAULT nextval('public.actividades_evidencias_id_actividad_evidencia_seq'::regclass);


--
-- Name: actividades_herramientas id_actividad_herramienta; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_herramientas ALTER COLUMN id_actividad_herramienta SET DEFAULT nextval('public.actividades_herramientas_id_actividad_herramienta_seq'::regclass);


--
-- Name: actividades_insumos_reserva id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_insumos_reserva ALTER COLUMN id SET DEFAULT nextval('public.actividades_insumos_reserva_id_seq'::regclass);


--
-- Name: actividades_insumos_uso id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_insumos_uso ALTER COLUMN id SET DEFAULT nextval('public.actividades_insumos_uso_id_seq'::regclass);


--
-- Name: actividades_responsables id_actividad_responsable; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_responsables ALTER COLUMN id_actividad_responsable SET DEFAULT nextval('public.actividades_responsables_id_actividad_responsable_seq'::regclass);


--
-- Name: actividades_servicios id_actividad_servicio; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_servicios ALTER COLUMN id_actividad_servicio SET DEFAULT nextval('public.actividades_servicios_id_actividad_servicio_seq'::regclass);


--
-- Name: almacenes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.almacenes ALTER COLUMN id SET DEFAULT nextval('public.almacenes_id_seq'::regclass);


--
-- Name: categorias id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categorias ALTER COLUMN id SET DEFAULT nextval('public.categorias_id_seq'::regclass);


--
-- Name: clientes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clientes ALTER COLUMN id SET DEFAULT nextval('public.clientes_id_seq'::regclass);


--
-- Name: email_codes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_codes ALTER COLUMN id SET DEFAULT nextval('public.email_codes_id_seq'::regclass);


--
-- Name: facturas id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facturas ALTER COLUMN id SET DEFAULT nextval('public.facturas_id_seq'::regclass);


--
-- Name: insumos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.insumos ALTER COLUMN id SET DEFAULT nextval('public.insumos_id_seq'::regclass);


--
-- Name: lotes_produccion id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lotes_produccion ALTER COLUMN id SET DEFAULT nextval('public.lotes_produccion_id_seq'::regclass);


--
-- Name: movimientos_insumos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movimientos_insumos ALTER COLUMN id SET DEFAULT nextval('public.movimientos_insumos_id_seq'::regclass);


--
-- Name: movimientos_produccion id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movimientos_produccion ALTER COLUMN id SET DEFAULT nextval('public.movimientos_produccion_id_seq'::regclass);


--
-- Name: pagos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pagos ALTER COLUMN id SET DEFAULT nextval('public.pagos_id_seq'::regclass);


--
-- Name: permisos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permisos ALTER COLUMN id SET DEFAULT nextval('public.permisos_id_seq'::regclass);


--
-- Name: productos_agro id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.productos_agro ALTER COLUMN id SET DEFAULT nextval('public.productos_agro_id_seq'::regclass);


--
-- Name: proveedores id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proveedores ALTER COLUMN id SET DEFAULT nextval('public.proveedores_id_seq'::regclass);


--
-- Name: rol_permisos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rol_permisos ALTER COLUMN id SET DEFAULT nextval('public.rol_permisos_id_seq'::regclass);


--
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- Name: usuarios_permisos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios_permisos ALTER COLUMN id SET DEFAULT nextval('public.usuarios_permisos_id_seq'::regclass);


--
-- Name: ventas id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ventas ALTER COLUMN id SET DEFAULT nextval('public.ventas_id_seq'::regclass);


--
-- Name: ventas_detalles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ventas_detalles ALTER COLUMN id SET DEFAULT nextval('public.ventas_detalles_id_seq'::regclass);


--
-- Name: actividades_insumos_uso PK_0cc0ff2c078a7616db43b05bd30; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_insumos_uso
    ADD CONSTRAINT "PK_0cc0ff2c078a7616db43b05bd30" PRIMARY KEY (id);


--
-- Name: actividad_historial PK_11f8b65adcf41299c8ec9b29011; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividad_historial
    ADD CONSTRAINT "PK_11f8b65adcf41299c8ec9b29011" PRIMARY KEY (id_actividad_historial);


--
-- Name: usuarios_permisos PK_14b4a543bf6ec94435a174ee90e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios_permisos
    ADD CONSTRAINT "PK_14b4a543bf6ec94435a174ee90e" PRIMARY KEY (id);


--
-- Name: proveedores PK_1dcf121f19f362fb1b4c0a493a9; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.proveedores
    ADD CONSTRAINT "PK_1dcf121f19f362fb1b4c0a493a9" PRIMARY KEY (id);


--
-- Name: lotes_produccion PK_245f08534328efe79cc2cc1ccd8; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lotes_produccion
    ADD CONSTRAINT "PK_245f08534328efe79cc2cc1ccd8" PRIMARY KEY (id);


--
-- Name: almacenes PK_2af9818dc2019bc97c7d26217e1; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.almacenes
    ADD CONSTRAINT "PK_2af9818dc2019bc97c7d26217e1" PRIMARY KEY (id);


--
-- Name: rol_permisos PK_2c68f1f399191ac33c3c248a9d9; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rol_permisos
    ADD CONSTRAINT "PK_2c68f1f399191ac33c3c248a9d9" PRIMARY KEY (id);


--
-- Name: permisos PK_3127bd9cfeb13ae76186d0d9b38; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permisos
    ADD CONSTRAINT "PK_3127bd9cfeb13ae76186d0d9b38" PRIMARY KEY (id);


--
-- Name: pagos PK_37321ca70a2ed50885dc205beb2; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pagos
    ADD CONSTRAINT "PK_37321ca70a2ed50885dc205beb2" PRIMARY KEY (id);


--
-- Name: categorias PK_3886a26251605c571c6b4f861fe; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categorias
    ADD CONSTRAINT "PK_3886a26251605c571c6b4f861fe" PRIMARY KEY (id);


--
-- Name: actividades_insumos_reserva PK_3dafed0fb9b36627965a5dd8886; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_insumos_reserva
    ADD CONSTRAINT "PK_3dafed0fb9b36627965a5dd8886" PRIMARY KEY (id);


--
-- Name: productos_agro PK_3f2394dec7a57ca911917ec0c6e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.productos_agro
    ADD CONSTRAINT "PK_3f2394dec7a57ca911917ec0c6e" PRIMARY KEY (id);


--
-- Name: actividades_evidencias PK_5acce30cd50102ddd72850053d4; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_evidencias
    ADD CONSTRAINT "PK_5acce30cd50102ddd72850053d4" PRIMARY KEY (id_actividad_evidencia);


--
-- Name: email_codes PK_6ed15013da989317f69306da6e3; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_codes
    ADD CONSTRAINT "PK_6ed15013da989317f69306da6e3" PRIMARY KEY (id);


--
-- Name: ventas_detalles PK_9f0d45a2a28df1e30e0d4cd8b57; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ventas_detalles
    ADD CONSTRAINT "PK_9f0d45a2a28df1e30e0d4cd8b57" PRIMARY KEY (id);


--
-- Name: actividades_responsables PK_ad951d38ffb4299f314732e25ba; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_responsables
    ADD CONSTRAINT "PK_ad951d38ffb4299f314732e25ba" PRIMARY KEY (id_actividad_responsable);


--
-- Name: insumos PK_b4e1b727a7b140e698e3a3dc7af; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.insumos
    ADD CONSTRAINT "PK_b4e1b727a7b140e698e3a3dc7af" PRIMARY KEY (id);


--
-- Name: movimientos_produccion PK_b60c7034e7a75bb9249293644da; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movimientos_produccion
    ADD CONSTRAINT "PK_b60c7034e7a75bb9249293644da" PRIMARY KEY (id);


--
-- Name: ventas PK_b8b73abe8561829c019531d9a2e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ventas
    ADD CONSTRAINT "PK_b8b73abe8561829c019531d9a2e" PRIMARY KEY (id);


--
-- Name: movimientos_insumos PK_bc8f3965426ecbfc9ab5424b4f3; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movimientos_insumos
    ADD CONSTRAINT "PK_bc8f3965426ecbfc9ab5424b4f3" PRIMARY KEY (id);


--
-- Name: roles PK_c1433d71a4838793a49dcad46ab; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY (id);


--
-- Name: actividades_herramientas PK_c52316dfe88e6bacb84b2d4376d; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_herramientas
    ADD CONSTRAINT "PK_c52316dfe88e6bacb84b2d4376d" PRIMARY KEY (id_actividad_herramienta);


--
-- Name: usuarios PK_d7281c63c176e152e4c531594a8; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT "PK_d7281c63c176e152e4c531594a8" PRIMARY KEY (id);


--
-- Name: clientes PK_d76bf3571d906e4e86470482c08; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clientes
    ADD CONSTRAINT "PK_d76bf3571d906e4e86470482c08" PRIMARY KEY (id);


--
-- Name: actividades_servicios PK_e55d3e8699acebe5ef6e86acc3b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_servicios
    ADD CONSTRAINT "PK_e55d3e8699acebe5ef6e86acc3b" PRIMARY KEY (id_actividad_servicio);


--
-- Name: facturas PK_f302947c1e4773639b20707a8bc; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facturas
    ADD CONSTRAINT "PK_f302947c1e4773639b20707a8bc" PRIMARY KEY (id);


--
-- Name: actividades PK_ffb82d90c49c4823faadceaea39; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades
    ADD CONSTRAINT "PK_ffb82d90c49c4823faadceaea39" PRIMARY KEY (id_actividad);


--
-- Name: productos_agro UQ_00b3985791cfa8550a7a4aacbfe; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.productos_agro
    ADD CONSTRAINT "UQ_00b3985791cfa8550a7a4aacbfe" UNIQUE (nombre);


--
-- Name: rol_permisos UQ_067796fbfaef54cc93449fa4388; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rol_permisos
    ADD CONSTRAINT "UQ_067796fbfaef54cc93449fa4388" UNIQUE ("rolId", "permisoId");


--
-- Name: permisos UQ_0fea7aa2110562d76c2bc927eae; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permisos
    ADD CONSTRAINT "UQ_0fea7aa2110562d76c2bc927eae" UNIQUE (nombre);


--
-- Name: usuarios_permisos UQ_1f09d2bdf77871b31160d280a61; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios_permisos
    ADD CONSTRAINT "UQ_1f09d2bdf77871b31160d280a61" UNIQUE ("usuarioId", "permisoId");


--
-- Name: clientes UQ_9bf38ce473766f59a4dcf2fbffa; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clientes
    ADD CONSTRAINT "UQ_9bf38ce473766f59a4dcf2fbffa" UNIQUE (identificacion);


--
-- Name: roles UQ_a5be7aa67e759e347b1c6464e10; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT "UQ_a5be7aa67e759e347b1c6464e10" UNIQUE (nombre);


--
-- Name: facturas UQ_e96e0896b0f2a4319d61fcf9ff7; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facturas
    ADD CONSTRAINT "UQ_e96e0896b0f2a4319d61fcf9ff7" UNIQUE (numero);


--
-- Name: usuarios uq_usuarios_correo; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT uq_usuarios_correo UNIQUE (correo);


--
-- Name: IDX_2dd2d8a856bfe22dc889e47600; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_2dd2d8a856bfe22dc889e47600" ON public.lotes_produccion USING btree (cultivo_id);


--
-- Name: IDX_4c86df5e03d591485cb8fd20e9; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_4c86df5e03d591485cb8fd20e9" ON public.pagos USING btree (venta_id);


--
-- Name: IDX_6a9b8170c731e6ca2449ea27c5; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_6a9b8170c731e6ca2449ea27c5" ON public.ventas USING btree (cliente_id);


--
-- Name: IDX_c154fb6d3326b5e1d0daacc25a; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_c154fb6d3326b5e1d0daacc25a" ON public.movimientos_produccion USING btree (lote_produccion_id);


--
-- Name: IDX_f3a56ec7bb819cf80070d68522; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_f3a56ec7bb819cf80070d68522" ON public.lotes_produccion USING btree (producto_agro_id);


--
-- Name: IDX_fa74d2110e6a7294e73e752a33; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_fa74d2110e6a7294e73e752a33" ON public.facturas USING btree (venta_id);


--
-- Name: IDX_fc057def068976c5457cd47319; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_fc057def068976c5457cd47319" ON public.movimientos_produccion USING btree (venta_id);


--
-- Name: IDX_fd69016534edf8af3cba53ecc5; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_fd69016534edf8af3cba53ecc5" ON public.ventas_detalles USING btree (venta_id);


--
-- Name: actividades_herramientas FK_0419783ce9833770adf5d58983f; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_herramientas
    ADD CONSTRAINT "FK_0419783ce9833770adf5d58983f" FOREIGN KEY (id_actividad) REFERENCES public.actividades(id_actividad) ON DELETE CASCADE;


--
-- Name: insumos FK_1acafbf46b10a4650b5935ee728; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.insumos
    ADD CONSTRAINT "FK_1acafbf46b10a4650b5935ee728" FOREIGN KEY ("categoriaId") REFERENCES public.categorias(id);


--
-- Name: movimientos_insumos FK_4b341628a0f02b99123651c442a; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movimientos_insumos
    ADD CONSTRAINT "FK_4b341628a0f02b99123651c442a" FOREIGN KEY ("almacenOrigenId") REFERENCES public.almacenes(id);


--
-- Name: usuarios_permisos FK_4be7ee93f0a8b3a31ffc9116ae7; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios_permisos
    ADD CONSTRAINT "FK_4be7ee93f0a8b3a31ffc9116ae7" FOREIGN KEY ("permisoId") REFERENCES public.permisos(id);


--
-- Name: movimientos_insumos FK_4eca2bfe7f2ee074903262cdf6b; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movimientos_insumos
    ADD CONSTRAINT "FK_4eca2bfe7f2ee074903262cdf6b" FOREIGN KEY ("insumoId") REFERENCES public.insumos(id);


--
-- Name: actividades_insumos_uso FK_53e5415f258cfbf0ccbfd79a87c; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_insumos_uso
    ADD CONSTRAINT "FK_53e5415f258cfbf0ccbfd79a87c" FOREIGN KEY ("insumoId") REFERENCES public.insumos(id);


--
-- Name: email_codes FK_591f93ef91a40dca78c240a0254; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_codes
    ADD CONSTRAINT "FK_591f93ef91a40dca78c240a0254" FOREIGN KEY ("usuarioId") REFERENCES public.usuarios(id);


--
-- Name: actividades_insumos_reserva FK_5ac70fe24d451b8fc6d21317aed; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_insumos_reserva
    ADD CONSTRAINT "FK_5ac70fe24d451b8fc6d21317aed" FOREIGN KEY ("insumoId") REFERENCES public.insumos(id);


--
-- Name: actividades_responsables FK_771372d5fb366051e8dfa3e31ba; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_responsables
    ADD CONSTRAINT "FK_771372d5fb366051e8dfa3e31ba" FOREIGN KEY (id_actividad) REFERENCES public.actividades(id_actividad) ON DELETE CASCADE;


--
-- Name: insumos FK_8868e4cb08cfb3515bfaeef0880; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.insumos
    ADD CONSTRAINT "FK_8868e4cb08cfb3515bfaeef0880" FOREIGN KEY ("proveedorId") REFERENCES public.proveedores(id);


--
-- Name: actividad_historial FK_9cb6798868fe3cf4385ded17904; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividad_historial
    ADD CONSTRAINT "FK_9cb6798868fe3cf4385ded17904" FOREIGN KEY (id_actividad) REFERENCES public.actividades(id_actividad) ON DELETE CASCADE;


--
-- Name: rol_permisos FK_a19038a8652d3e0ac882cf2141e; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rol_permisos
    ADD CONSTRAINT "FK_a19038a8652d3e0ac882cf2141e" FOREIGN KEY ("permisoId") REFERENCES public.permisos(id);


--
-- Name: insumos FK_a4754101d7f9160ead1042ad2d6; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.insumos
    ADD CONSTRAINT "FK_a4754101d7f9160ead1042ad2d6" FOREIGN KEY ("almacenId") REFERENCES public.almacenes(id);


--
-- Name: rol_permisos FK_b39138a3ce555d2ecd72ce57540; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rol_permisos
    ADD CONSTRAINT "FK_b39138a3ce555d2ecd72ce57540" FOREIGN KEY ("rolId") REFERENCES public.roles(id);


--
-- Name: actividades_servicios FK_c1bf1dfed9694e699b280ffd3c5; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_servicios
    ADD CONSTRAINT "FK_c1bf1dfed9694e699b280ffd3c5" FOREIGN KEY (id_actividad) REFERENCES public.actividades(id_actividad) ON DELETE CASCADE;


--
-- Name: usuarios_permisos FK_dc59163768441da2c17c31a2c75; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios_permisos
    ADD CONSTRAINT "FK_dc59163768441da2c17c31a2c75" FOREIGN KEY ("usuarioId") REFERENCES public.usuarios(id);


--
-- Name: actividades_evidencias FK_f136878fd3443da6f5ef40ccbca; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_evidencias
    ADD CONSTRAINT "FK_f136878fd3443da6f5ef40ccbca" FOREIGN KEY (id_actividad) REFERENCES public.actividades(id_actividad) ON DELETE CASCADE;


--
-- Name: movimientos_insumos FK_f5c80f965a2473d34a480b2b8f3; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movimientos_insumos
    ADD CONSTRAINT "FK_f5c80f965a2473d34a480b2b8f3" FOREIGN KEY ("almacenDestinoId") REFERENCES public.almacenes(id);


--
-- Name: facturas fk_facturas_venta; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facturas
    ADD CONSTRAINT fk_facturas_venta FOREIGN KEY (venta_id) REFERENCES public.ventas(id);


--
-- Name: actividad_historial fk_historial_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividad_historial
    ADD CONSTRAINT fk_historial_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id);


--
-- Name: lotes_produccion fk_lote_producto; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lotes_produccion
    ADD CONSTRAINT fk_lote_producto FOREIGN KEY (producto_agro_id) REFERENCES public.productos_agro(id);


--
-- Name: movimientos_produccion fk_movimiento_lote; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movimientos_produccion
    ADD CONSTRAINT fk_movimiento_lote FOREIGN KEY (lote_produccion_id) REFERENCES public.lotes_produccion(id);


--
-- Name: movimientos_produccion fk_movimiento_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movimientos_produccion
    ADD CONSTRAINT fk_movimiento_usuario FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id);


--
-- Name: movimientos_produccion fk_movimiento_venta; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.movimientos_produccion
    ADD CONSTRAINT fk_movimiento_venta FOREIGN KEY (venta_id) REFERENCES public.ventas(id);


--
-- Name: pagos fk_pagos_venta; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pagos
    ADD CONSTRAINT fk_pagos_venta FOREIGN KEY (venta_id) REFERENCES public.ventas(id);


--
-- Name: actividades_responsables fk_responsable_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.actividades_responsables
    ADD CONSTRAINT fk_responsable_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id);


--
-- Name: usuarios fk_usuarios_rol; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT fk_usuarios_rol FOREIGN KEY ("rolId") REFERENCES public.roles(id);


--
-- Name: ventas_detalles fk_venta_detalle_lote; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ventas_detalles
    ADD CONSTRAINT fk_venta_detalle_lote FOREIGN KEY (lote_produccion_id) REFERENCES public.lotes_produccion(id);


--
-- Name: ventas_detalles fk_venta_detalle_producto; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ventas_detalles
    ADD CONSTRAINT fk_venta_detalle_producto FOREIGN KEY (producto_agro_id) REFERENCES public.productos_agro(id);


--
-- Name: ventas_detalles fk_venta_detalle_venta; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ventas_detalles
    ADD CONSTRAINT fk_venta_detalle_venta FOREIGN KEY (venta_id) REFERENCES public.ventas(id);


--
-- Name: ventas fk_ventas_cliente; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ventas
    ADD CONSTRAINT fk_ventas_cliente FOREIGN KEY (cliente_id) REFERENCES public.clientes(id);


--
-- Name: ventas fk_ventas_usuario; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ventas
    ADD CONSTRAINT fk_ventas_usuario FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id);


--
-- Name: ventas fk_ventas_usuario_anulacion; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ventas
    ADD CONSTRAINT fk_ventas_usuario_anulacion FOREIGN KEY (anulada_por_usuario_id) REFERENCES public.usuarios(id);


--
-- Name: lotes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lotes (
    id integer NOT NULL,
    nombre character varying NOT NULL,
    ubicacion character varying,
    "areaHa" double precision DEFAULT 0 NOT NULL,
    responsable character varying,
    estado character varying DEFAULT 'Activo' NOT NULL,
    "areaM2" double precision,
    geom character varying,
    centroide character varying,
    descripcion character varying,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);

CREATE SEQUENCE public.lotes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.lotes_id_seq OWNED BY public.lotes.id;

ALTER TABLE ONLY public.lotes ALTER COLUMN id SET DEFAULT nextval('public.lotes_id_seq'::regclass);

ALTER TABLE ONLY public.lotes
    ADD CONSTRAINT lotes_pkey PRIMARY KEY (id);


--
-- Name: sublotes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sublotes (
    id integer NOT NULL,
    nombre character varying NOT NULL,
    lote_id integer NOT NULL,
    "areaHa" double precision DEFAULT 0 NOT NULL,
    "fechaSiembra" date,
    responsable character varying,
    estado character varying DEFAULT 'Activo' NOT NULL,
    "areaM2" double precision,
    geom character varying,
    centroide character varying,
    descripcion character varying,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);

CREATE SEQUENCE public.sublotes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.sublotes_id_seq OWNED BY public.sublotes.id;

ALTER TABLE ONLY public.sublotes ALTER COLUMN id SET DEFAULT nextval('public.sublotes_id_seq'::regclass);

ALTER TABLE ONLY public.sublotes
    ADD CONSTRAINT sublotes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.sublotes
    ADD CONSTRAINT fk_sublotes_lote FOREIGN KEY (lote_id) REFERENCES public.lotes(id);


--
-- Name: cultivos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cultivos (
    id integer NOT NULL,
    "nombreCultivo" character varying NOT NULL,
    "tipoCultivo" character varying NOT NULL,
    variedad character varying,
    lote_id integer NOT NULL,
    sublote_id integer,
    "areaSembrada" double precision,
    "fechaSiembra" date,
    "fechaFinalizacion" date,
    "cantidadSembrada" double precision,
    responsable character varying,
    estado character varying DEFAULT 'Sembrado' NOT NULL,
    descripcion character varying,
    img_cultivo character varying,
    "costoTotal" double precision DEFAULT 0,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone,
    "fechaCreacion" timestamp without time zone DEFAULT now() NOT NULL
);

CREATE SEQUENCE public.cultivos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.cultivos_id_seq OWNED BY public.cultivos.id;

ALTER TABLE ONLY public.cultivos ALTER COLUMN id SET DEFAULT nextval('public.cultivos_id_seq'::regclass);

ALTER TABLE ONLY public.cultivos
    ADD CONSTRAINT cultivos_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.cultivos
    ADD CONSTRAINT fk_cultivos_lote FOREIGN KEY (lote_id) REFERENCES public.lotes(id);

ALTER TABLE ONLY public.cultivos
    ADD CONSTRAINT fk_cultivos_sublote FOREIGN KEY (sublote_id) REFERENCES public.sublotes(id);


--
-- Name: tipos_cultivos_wiki; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tipos_cultivos_wiki (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    descripcion text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone
);

CREATE SEQUENCE public.tipos_cultivos_wiki_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.tipos_cultivos_wiki_id_seq OWNED BY public.tipos_cultivos_wiki.id;

ALTER TABLE ONLY public.tipos_cultivos_wiki
    ALTER COLUMN id SET DEFAULT nextval('public.tipos_cultivos_wiki_id_seq'::regclass);

ALTER TABLE ONLY public.tipos_cultivos_wiki
    ADD CONSTRAINT tipos_cultivos_wiki_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.tipos_cultivos_wiki
-- Unicos parciales: el nombre solo es unico entre registros vigentes.
-- Con un UNIQUE completo, el borrado logico dejaba el nombre reservado
-- para siempre y no se podia reutilizar.
--
-- Name: tipos_cultivos_wiki uq_tipos_cultivos_wiki_nombre; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_tipos_cultivos_wiki_nombre ON public.tipos_cultivos_wiki USING btree (nombre) WHERE (deleted_at IS NULL);


--
-- Name: wiki_tipo_epa uq_wiki_tipo_epa_nombre; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_wiki_tipo_epa_nombre ON public.wiki_tipo_epa USING btree (nombre) WHERE (deleted_at IS NULL);


--
-- Name: epas uq_epas_nombre; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_epas_nombre ON public.epas USING btree (nombre) WHERE (deleted_at IS NULL);


--
-- Name: wiki_tipo_epa; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wiki_tipo_epa (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    descripcion text,
    "tipoEpaEnum" character varying(20) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT ck_wiki_tipo_epa_enum CHECK ((("tipoEpaEnum")::text = ANY ((ARRAY['ENFERMEDAD'::character varying, 'PLAGA'::character varying, 'ARVENSE'::character varying, 'DEFICIENCIA'::character varying])::text[])))
);

CREATE SEQUENCE public.wiki_tipo_epa_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.wiki_tipo_epa_id_seq OWNED BY public.wiki_tipo_epa.id;

ALTER TABLE ONLY public.wiki_tipo_epa
    ALTER COLUMN id SET DEFAULT nextval('public.wiki_tipo_epa_id_seq'::regclass);

ALTER TABLE ONLY public.wiki_tipo_epa
    ADD CONSTRAINT wiki_tipo_epa_pkey PRIMARY KEY (id);


--
-- Name: epas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.epas (
    id integer NOT NULL,
    nombre character varying(150) NOT NULL,
    "tipoEpa" character varying(20) NOT NULL,
    "nombreCientifico" character varying(150),
    "agenteCausal" character varying(150),
    severidad character varying(10) DEFAULT 'MEDIA'::character varying NOT NULL,
    incidencia numeric(5,2) DEFAULT 0 NOT NULL,
    "ultimaDeteccion" date,
    "cultivosAfectados" text[],
    descripcion text,
    sintomas text,
    "manejoYControl" text,
    "mesesProbables" integer[],
    temporadas text[],
    "notasEstacionalidad" text,
    "fotosSintomas" text[],
    "fotosGenerales" text[],
    tags text[],
    "creadoPorUsuarioId" integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    deleted_at timestamp without time zone,
    CONSTRAINT ck_epas_incidencia CHECK (((incidencia >= (0)::numeric) AND (incidencia <= (100)::numeric))),
    CONSTRAINT ck_epas_meses CHECK ((("mesesProbables" IS NULL) OR ("mesesProbables" <@ ARRAY[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]))),
    CONSTRAINT ck_epas_severidad CHECK (((severidad)::text = ANY ((ARRAY['ALTA'::character varying, 'MEDIA'::character varying, 'BAJA'::character varying])::text[]))),
    CONSTRAINT ck_epas_tipo CHECK ((("tipoEpa")::text = ANY ((ARRAY['ENFERMEDAD'::character varying, 'PLAGA'::character varying, 'ARVENSE'::character varying, 'DEFICIENCIA'::character varying])::text[])))
);

CREATE SEQUENCE public.epas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.epas_id_seq OWNED BY public.epas.id;

ALTER TABLE ONLY public.epas ALTER COLUMN id SET DEFAULT nextval('public.epas_id_seq'::regclass);

ALTER TABLE ONLY public.epas
    ADD CONSTRAINT epas_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.epas
    ADD CONSTRAINT fk_epas_usuario FOREIGN KEY ("creadoPorUsuarioId") REFERENCES public.usuarios(id) ON DELETE SET NULL ON UPDATE CASCADE;


--
-- Name: epa_tipos_cultivos_wiki; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.epa_tipos_cultivos_wiki (
    "epaId" integer NOT NULL,
    "tipoCultivoWikiId" integer NOT NULL
);

ALTER TABLE ONLY public.epa_tipos_cultivos_wiki
    ADD CONSTRAINT pk_epa_tipos_cultivos PRIMARY KEY ("epaId", "tipoCultivoWikiId");

ALTER TABLE ONLY public.epa_tipos_cultivos_wiki
    ADD CONSTRAINT fk_etc_epa FOREIGN KEY ("epaId") REFERENCES public.epas(id) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE ONLY public.epa_tipos_cultivos_wiki
    ADD CONSTRAINT fk_etc_tipo FOREIGN KEY ("tipoCultivoWikiId") REFERENCES public.tipos_cultivos_wiki(id) ON DELETE CASCADE ON UPDATE CASCADE;


-- ----------------------------------------------------------------------------
-- Módulo de venta de perritos (también en db/migraciones/001_perritos.sql)
-- ----------------------------------------------------------------------------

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

--
-- PostgreSQL database dump complete
--


