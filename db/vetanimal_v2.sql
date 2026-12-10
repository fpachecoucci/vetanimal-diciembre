-- ============================================================
-- VetAnimal · Base de datos NUEVA (vetanimal_v2) con las mejoras de diciembre 2026
-- Estructura completa + datos de demostración.
--
-- Uso: crear una base nueva (por ejemplo, un proyecto nuevo de Supabase o la base
-- local) y ejecutar este archivo entero (Supabase → SQL Editor, o
-- `psql -d vetanimal_v2 -f db/vetanimal_v2.sql`). NO ejecutarlo sobre la base original:
-- empieza borrando las tablas que encuentre.
--
-- No hace falta si usás `npm run dev`: el servidor crea las tablas y carga los datos solo.
-- ============================================================
--
-- PostgreSQL database dump
--


-- Dumped from database version 16.15 (Ubuntu 16.15-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.15 (Ubuntu 16.15-0ubuntu0.24.04.1)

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

ALTER TABLE IF EXISTS ONLY "public"."vacunas" DROP CONSTRAINT IF EXISTS "vacunas_mascota_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."turnos" DROP CONSTRAINT IF EXISTS "turnos_veterinario_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."turnos" DROP CONSTRAINT IF EXISTS "turnos_servicio_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."turnos" DROP CONSTRAINT IF EXISTS "turnos_sede_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."turnos" DROP CONSTRAINT IF EXISTS "turnos_mascota_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."turnos" DROP CONSTRAINT IF EXISTS "turnos_derivacion_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."suscripciones_push" DROP CONSTRAINT IF EXISTS "suscripciones_push_usuario_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."sesiones" DROP CONSTRAINT IF EXISTS "sesiones_usuario_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."sede_servicios" DROP CONSTRAINT IF EXISTS "sede_servicios_servicio_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."sede_servicios" DROP CONSTRAINT IF EXISTS "sede_servicios_sede_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."recuperaciones_password" DROP CONSTRAINT IF EXISTS "recuperaciones_password_usuario_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."recetas" DROP CONSTRAINT IF EXISTS "recetas_consulta_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."pedidos" DROP CONSTRAINT IF EXISTS "pedidos_usuario_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."pedido_items" DROP CONSTRAINT IF EXISTS "pedido_items_producto_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."pedido_items" DROP CONSTRAINT IF EXISTS "pedido_items_pedido_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."pagos" DROP CONSTRAINT IF EXISTS "pagos_pedido_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."ordenes_medicas" DROP CONSTRAINT IF EXISTS "ordenes_medicas_consulta_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."mascotas" DROP CONSTRAINT IF EXISTS "mascotas_usuario_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."horarios_veterinario" DROP CONSTRAINT IF EXISTS "horarios_veterinario_veterinario_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."horarios_veterinario" DROP CONSTRAINT IF EXISTS "horarios_veterinario_sede_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."estudios" DROP CONSTRAINT IF EXISTS "estudios_veterinario_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."estudios" DROP CONSTRAINT IF EXISTS "estudios_mascota_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."estudios" DROP CONSTRAINT IF EXISTS "estudios_consulta_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."derivaciones" DROP CONSTRAINT IF EXISTS "derivaciones_veterinario_emisor_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."derivaciones" DROP CONSTRAINT IF EXISTS "derivaciones_mascota_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."derivaciones" DROP CONSTRAINT IF EXISTS "derivaciones_centro_destino_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."consultas" DROP CONSTRAINT IF EXISTS "consultas_veterinario_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."consultas" DROP CONSTRAINT IF EXISTS "consultas_turno_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."consultas" DROP CONSTRAINT IF EXISTS "consultas_mascota_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."avisos_operativos" DROP CONSTRAINT IF EXISTS "avisos_operativos_usuario_id_fkey";
ALTER TABLE IF EXISTS ONLY "public"."adjuntos_clinicos" DROP CONSTRAINT IF EXISTS "adjuntos_clinicos_consulta_id_fkey";
DROP INDEX IF EXISTS "public"."uq_usuarios_email";
DROP INDEX IF EXISTS "public"."uq_usuarios_dni";
DROP INDEX IF EXISTS "public"."uq_turnos_horario";
DROP INDEX IF EXISTS "public"."uq_suscripciones_push_endpoint";
DROP INDEX IF EXISTS "public"."uq_pagos_referencia";
DROP INDEX IF EXISTS "public"."uq_pagos_pedido";
DROP INDEX IF EXISTS "public"."uq_mascotas_codigo_qr";
DROP INDEX IF EXISTS "public"."uq_derivaciones_codigo";
DROP INDEX IF EXISTS "public"."idx_vacunas_mascota";
DROP INDEX IF EXISTS "public"."idx_usuarios_nombre";
DROP INDEX IF EXISTS "public"."idx_turnos_sede";
DROP INDEX IF EXISTS "public"."idx_turnos_mascota";
DROP INDEX IF EXISTS "public"."idx_turnos_fecha";
DROP INDEX IF EXISTS "public"."idx_sesiones_usuario";
DROP INDEX IF EXISTS "public"."idx_recuperaciones_usuario";
DROP INDEX IF EXISTS "public"."idx_recetas_consulta";
DROP INDEX IF EXISTS "public"."idx_pedidos_usuario";
DROP INDEX IF EXISTS "public"."idx_pedido_items_pedido";
DROP INDEX IF EXISTS "public"."idx_ordenes_medicas_consulta";
DROP INDEX IF EXISTS "public"."idx_operativos_fecha";
DROP INDEX IF EXISTS "public"."idx_mascotas_usuario";
DROP INDEX IF EXISTS "public"."idx_mascotas_nombre";
DROP INDEX IF EXISTS "public"."idx_horarios_veterinario";
DROP INDEX IF EXISTS "public"."idx_estudios_mascota";
DROP INDEX IF EXISTS "public"."idx_estudios_consulta";
DROP INDEX IF EXISTS "public"."idx_derivaciones_mascota";
DROP INDEX IF EXISTS "public"."idx_consultas_mascota";
DROP INDEX IF EXISTS "public"."idx_avisos_localidad";
DROP INDEX IF EXISTS "public"."idx_adjuntos_consulta";
ALTER TABLE IF EXISTS ONLY "public"."vacunas" DROP CONSTRAINT IF EXISTS "vacunas_pkey";
ALTER TABLE IF EXISTS ONLY "public"."usuarios" DROP CONSTRAINT IF EXISTS "usuarios_pkey";
ALTER TABLE IF EXISTS ONLY "public"."turnos" DROP CONSTRAINT IF EXISTS "turnos_pkey";
ALTER TABLE IF EXISTS ONLY "public"."suscripciones_push" DROP CONSTRAINT IF EXISTS "suscripciones_push_pkey";
ALTER TABLE IF EXISTS ONLY "public"."sesiones" DROP CONSTRAINT IF EXISTS "sesiones_pkey";
ALTER TABLE IF EXISTS ONLY "public"."servicios" DROP CONSTRAINT IF EXISTS "servicios_pkey";
ALTER TABLE IF EXISTS ONLY "public"."sedes" DROP CONSTRAINT IF EXISTS "sedes_pkey";
ALTER TABLE IF EXISTS ONLY "public"."sede_servicios" DROP CONSTRAINT IF EXISTS "sede_servicios_pkey";
ALTER TABLE IF EXISTS ONLY "public"."recuperaciones_password" DROP CONSTRAINT IF EXISTS "recuperaciones_password_pkey";
ALTER TABLE IF EXISTS ONLY "public"."recetas" DROP CONSTRAINT IF EXISTS "recetas_pkey";
ALTER TABLE IF EXISTS ONLY "public"."productos" DROP CONSTRAINT IF EXISTS "productos_pkey";
ALTER TABLE IF EXISTS ONLY "public"."pedidos" DROP CONSTRAINT IF EXISTS "pedidos_pkey";
ALTER TABLE IF EXISTS ONLY "public"."pedido_items" DROP CONSTRAINT IF EXISTS "pedido_items_pkey";
ALTER TABLE IF EXISTS ONLY "public"."pagos" DROP CONSTRAINT IF EXISTS "pagos_pkey";
ALTER TABLE IF EXISTS ONLY "public"."ordenes_medicas" DROP CONSTRAINT IF EXISTS "ordenes_medicas_pkey";
ALTER TABLE IF EXISTS ONLY "public"."operativos_moviles" DROP CONSTRAINT IF EXISTS "operativos_moviles_pkey";
ALTER TABLE IF EXISTS ONLY "public"."mascotas" DROP CONSTRAINT IF EXISTS "mascotas_pkey";
ALTER TABLE IF EXISTS ONLY "public"."horarios_veterinario" DROP CONSTRAINT IF EXISTS "horarios_veterinario_pkey";
ALTER TABLE IF EXISTS ONLY "public"."estudios" DROP CONSTRAINT IF EXISTS "estudios_pkey";
ALTER TABLE IF EXISTS ONLY "public"."derivaciones" DROP CONSTRAINT IF EXISTS "derivaciones_pkey";
ALTER TABLE IF EXISTS ONLY "public"."consultas" DROP CONSTRAINT IF EXISTS "consultas_pkey";
ALTER TABLE IF EXISTS ONLY "public"."centros_derivacion" DROP CONSTRAINT IF EXISTS "centros_derivacion_pkey";
ALTER TABLE IF EXISTS ONLY "public"."avisos_operativos" DROP CONSTRAINT IF EXISTS "avisos_operativos_pkey";
ALTER TABLE IF EXISTS ONLY "public"."adjuntos_clinicos" DROP CONSTRAINT IF EXISTS "adjuntos_clinicos_pkey";
DROP TABLE IF EXISTS "public"."vacunas";
DROP TABLE IF EXISTS "public"."usuarios";
DROP TABLE IF EXISTS "public"."turnos";
DROP TABLE IF EXISTS "public"."suscripciones_push";
DROP TABLE IF EXISTS "public"."sesiones";
DROP TABLE IF EXISTS "public"."servicios";
DROP TABLE IF EXISTS "public"."sedes";
DROP TABLE IF EXISTS "public"."sede_servicios";
DROP TABLE IF EXISTS "public"."recuperaciones_password";
DROP TABLE IF EXISTS "public"."recetas";
DROP TABLE IF EXISTS "public"."productos";
DROP TABLE IF EXISTS "public"."pedidos";
DROP TABLE IF EXISTS "public"."pedido_items";
DROP TABLE IF EXISTS "public"."pagos";
DROP TABLE IF EXISTS "public"."ordenes_medicas";
DROP TABLE IF EXISTS "public"."operativos_moviles";
DROP TABLE IF EXISTS "public"."mascotas";
DROP TABLE IF EXISTS "public"."horarios_veterinario";
DROP TABLE IF EXISTS "public"."estudios";
DROP TABLE IF EXISTS "public"."derivaciones";
DROP TABLE IF EXISTS "public"."consultas";
DROP TABLE IF EXISTS "public"."centros_derivacion";
DROP TABLE IF EXISTS "public"."avisos_operativos";
DROP TABLE IF EXISTS "public"."adjuntos_clinicos";
DROP TYPE IF EXISTS "public"."tipo_entrega";
DROP TYPE IF EXISTS "public"."tipo_consulta";
DROP TYPE IF EXISTS "public"."rol_usuario";
DROP TYPE IF EXISTS "public"."estado_turno";
DROP TYPE IF EXISTS "public"."estado_pedido";
DROP TYPE IF EXISTS "public"."estado_derivacion";
DROP TYPE IF EXISTS "public"."categoria_servicio";
--
-- Name: SCHEMA "public"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA "public" IS 'standard public schema';


--
-- Name: categoria_servicio; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE "public"."categoria_servicio" AS ENUM (
    'general',
    'especializado'
);


--
-- Name: estado_derivacion; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE "public"."estado_derivacion" AS ENUM (
    'activa',
    'presentada',
    'completada',
    'vencida'
);


--
-- Name: estado_pedido; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE "public"."estado_pedido" AS ENUM (
    'pendiente',
    'pagado',
    'enviado',
    'entregado',
    'cancelado'
);


--
-- Name: estado_turno; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE "public"."estado_turno" AS ENUM (
    'pendiente',
    'confirmado',
    'cancelado',
    'completado'
);


--
-- Name: rol_usuario; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE "public"."rol_usuario" AS ENUM (
    'cliente',
    'veterinario'
);


--
-- Name: tipo_consulta; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE "public"."tipo_consulta" AS ENUM (
    'CONTROL',
    'EMERGENCIA',
    'VACUNA',
    'CIRUGIA',
    'DIAGNOSTICO'
);


--
-- Name: tipo_entrega; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE "public"."tipo_entrega" AS ENUM (
    'retiro',
    'envio'
);


SET default_tablespace = '';

SET default_table_access_method = "heap";

--
-- Name: adjuntos_clinicos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."adjuntos_clinicos" (
    "id" integer NOT NULL,
    "consulta_id" integer NOT NULL,
    "nombre" character varying(200) NOT NULL,
    "categoria" character varying(40) DEFAULT 'Documento'::character varying NOT NULL,
    "mime" character varying(100) DEFAULT 'application/octet-stream'::character varying NOT NULL,
    "tamano_bytes" integer DEFAULT 0 NOT NULL,
    "url" "text" NOT NULL,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: adjuntos_clinicos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."adjuntos_clinicos" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."adjuntos_clinicos_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: avisos_operativos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."avisos_operativos" (
    "usuario_id" integer NOT NULL,
    "localidad" character varying(120) NOT NULL
);


--
-- Name: centros_derivacion; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."centros_derivacion" (
    "id" character varying(60) NOT NULL,
    "nombre" character varying(160) NOT NULL,
    "direccion" character varying(200) NOT NULL,
    "localidad" character varying(120) NOT NULL,
    "telefono" character varying(40) DEFAULT ''::character varying NOT NULL,
    "whatsapp" character varying(40),
    "horarios" character varying(200) DEFAULT ''::character varying NOT NULL,
    "especialidades" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "equipamiento" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "medico_responsable" character varying(200) DEFAULT ''::character varying NOT NULL,
    "distancia_estimada" character varying(120) DEFAULT ''::character varying NOT NULL,
    "acepta_urgencias" boolean DEFAULT false NOT NULL,
    "orden" smallint DEFAULT 0 NOT NULL
);


--
-- Name: consultas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."consultas" (
    "id" integer NOT NULL,
    "mascota_id" integer NOT NULL,
    "veterinario_id" integer,
    "fecha" "date" NOT NULL,
    "tipo" "public"."tipo_consulta" DEFAULT 'CONTROL'::"public"."tipo_consulta" NOT NULL,
    "titulo" character varying(200) NOT NULL,
    "descripcion" "text" NOT NULL,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL,
    "hora" time without time zone,
    "motivo_consulta" "text",
    "antecedentes" "text",
    "sintomas" "text",
    "tiempo_evolucion" character varying(120),
    "examen_fisico" "text",
    "temperatura" numeric(4,1),
    "frecuencia_cardiaca" smallint,
    "frecuencia_respiratoria" smallint,
    "presion_arterial" character varying(20),
    "peso" numeric(5,2),
    "hallazgos" "text",
    "diagnostico" "text",
    "observaciones" "text",
    "recomendaciones" "text",
    "proximo_control" "date",
    "pautas_seguimiento" "text",
    "turno_id" integer,
    "actualizado_en" timestamp with time zone
);


--
-- Name: consultas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."consultas" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."consultas_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: derivaciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."derivaciones" (
    "id" integer NOT NULL,
    "codigo" character varying(40) NOT NULL,
    "mascota_id" integer NOT NULL,
    "veterinario_emisor_id" integer NOT NULL,
    "centro_destino_id" character varying(60) NOT NULL,
    "edad" numeric(4,1),
    "peso" numeric(5,2),
    "especialidad_derivada" character varying(120) NOT NULL,
    "estudio_solicitado" character varying(255) NOT NULL,
    "motivo_derivacion" character varying(500) NOT NULL,
    "sospecha_diagnostica" "text" NOT NULL,
    "resumen_clinico" "text",
    "indicaciones_previas" "text",
    "fecha_emision" "date" NOT NULL,
    "fecha_validez_hasta" "date" NOT NULL,
    "fecha_presentacion" "date",
    "hora_presentacion" time without time zone,
    "estado" "public"."estado_derivacion" DEFAULT 'activa'::"public"."estado_derivacion" NOT NULL,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: derivaciones_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."derivaciones" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."derivaciones_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: estudios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."estudios" (
    "id" integer NOT NULL,
    "mascota_id" integer NOT NULL,
    "nombre" character varying(200) NOT NULL,
    "tipo" character varying(60) DEFAULT 'Radiografía'::character varying NOT NULL,
    "fecha" "date" NOT NULL,
    "zona_anatomica" character varying(160),
    "imagen_url" "text",
    "observaciones" "text",
    "veterinario_id" integer,
    "veterinario_nombre" character varying(160),
    "institucion" character varying(200),
    "resultado_url" character varying(500) DEFAULT '#'::character varying NOT NULL,
    "consulta_id" integer,
    "estado" character varying(20) DEFAULT 'FINALIZADO'::character varying NOT NULL,
    "profesional_area" character varying(200),
    "archivo_nombre" character varying(200)
);


--
-- Name: estudios_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."estudios" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."estudios_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: horarios_veterinario; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."horarios_veterinario" (
    "id" integer NOT NULL,
    "veterinario_id" integer NOT NULL,
    "dia_semana" smallint NOT NULL,
    "hora_inicio" time without time zone NOT NULL,
    "hora_fin" time without time zone NOT NULL,
    "sede_id" integer
);


--
-- Name: horarios_veterinario_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."horarios_veterinario" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."horarios_veterinario_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: mascotas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."mascotas" (
    "id" integer NOT NULL,
    "usuario_id" integer NOT NULL,
    "nombre" character varying(80) NOT NULL,
    "especie" character varying(40) NOT NULL,
    "raza" character varying(80) DEFAULT ''::character varying NOT NULL,
    "edad" numeric(4,1),
    "peso" numeric(5,2),
    "foto" "text",
    "estado_salud" character varying(60) DEFAULT 'Estable'::character varying NOT NULL,
    "alergias" "text",
    "condiciones_cronicas" "text",
    "activo" boolean DEFAULT true NOT NULL,
    "codigo_qr" character varying(20),
    "qr_publico" boolean DEFAULT true NOT NULL,
    "qr_mensaje" "text",
    "qr_mostrar_telefono" boolean DEFAULT true NOT NULL,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: mascotas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."mascotas" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."mascotas_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: operativos_moviles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."operativos_moviles" (
    "id" integer NOT NULL,
    "titulo" character varying(160) NOT NULL,
    "organizador" character varying(160) DEFAULT ''::character varying NOT NULL,
    "servicios" character varying(255) NOT NULL,
    "fecha" "date" NOT NULL,
    "hora_inicio" time without time zone NOT NULL,
    "hora_fin" time without time zone NOT NULL,
    "direccion" character varying(200) NOT NULL,
    "localidad" character varying(120) NOT NULL,
    "latitud" numeric(9,6) NOT NULL,
    "longitud" numeric(9,6) NOT NULL,
    "requisitos" "text",
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL,
    "recordatorio_enviado_en" timestamp with time zone
);


--
-- Name: operativos_moviles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."operativos_moviles" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."operativos_moviles_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: ordenes_medicas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."ordenes_medicas" (
    "id" integer NOT NULL,
    "consulta_id" integer NOT NULL,
    "indicacion" character varying(255) NOT NULL,
    "frecuencia" character varying(80) DEFAULT ''::character varying NOT NULL,
    "duracion" character varying(80) DEFAULT ''::character varying NOT NULL,
    "estado" character varying(20) DEFAULT 'VIGENTE'::character varying NOT NULL,
    "fecha_inicio" "date",
    "orden" smallint DEFAULT 0 NOT NULL,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: ordenes_medicas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."ordenes_medicas" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."ordenes_medicas_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: pagos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."pagos" (
    "id" integer NOT NULL,
    "pedido_id" integer NOT NULL,
    "proveedor" character varying(40) DEFAULT 'simulado'::character varying NOT NULL,
    "referencia" character varying(40) NOT NULL,
    "monto" numeric(10,2) NOT NULL,
    "cuotas" smallint DEFAULT 1 NOT NULL,
    "tarjeta_marca" character varying(30) NOT NULL,
    "tarjeta_ultimos4" character(4) NOT NULL,
    "titular" character varying(120) NOT NULL,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: pagos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."pagos" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."pagos_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: pedido_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."pedido_items" (
    "id" integer NOT NULL,
    "pedido_id" integer NOT NULL,
    "producto_id" integer,
    "cantidad" integer NOT NULL,
    "precio_unitario" numeric(10,2) NOT NULL,
    "producto_nombre" character varying(200) NOT NULL,
    "producto_imagen" "text",
    "requiere_receta" boolean DEFAULT false NOT NULL,
    CONSTRAINT "pedido_items_cantidad_check" CHECK (("cantidad" > 0))
);


--
-- Name: pedido_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."pedido_items" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."pedido_items_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: pedidos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."pedidos" (
    "id" integer NOT NULL,
    "usuario_id" integer NOT NULL,
    "total" numeric(10,2) NOT NULL,
    "estado" "public"."estado_pedido" DEFAULT 'pendiente'::"public"."estado_pedido" NOT NULL,
    "entrega" "public"."tipo_entrega" DEFAULT 'retiro'::"public"."tipo_entrega" NOT NULL,
    "direccion_envio" character varying(255),
    "telefono_contacto" character varying(40),
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: pedidos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."pedidos" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."pedidos_id_seq"
    START WITH 1001
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: productos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."productos" (
    "id" integer NOT NULL,
    "nombre" character varying(200) NOT NULL,
    "categoria" character varying(60) DEFAULT 'Medicamentos'::character varying NOT NULL,
    "etiqueta" character varying(60) DEFAULT ''::character varying NOT NULL,
    "descripcion" "text",
    "precio" numeric(10,2) NOT NULL,
    "requiere_receta" boolean DEFAULT false NOT NULL,
    "stock" integer DEFAULT 0 NOT NULL,
    "imagen" "text",
    CONSTRAINT "productos_stock_check" CHECK (("stock" >= 0))
);


--
-- Name: productos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."productos" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."productos_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: recetas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."recetas" (
    "id" integer NOT NULL,
    "consulta_id" integer NOT NULL,
    "medicamento" character varying(200) NOT NULL,
    "dosis" character varying(80) NOT NULL,
    "via" character varying(40) DEFAULT 'Oral'::character varying NOT NULL,
    "frecuencia" character varying(80) DEFAULT ''::character varying NOT NULL,
    "duracion" character varying(80) DEFAULT ''::character varying NOT NULL,
    "indicaciones" "text",
    "estado" character varying(20) DEFAULT 'VIGENTE'::character varying NOT NULL,
    "fecha_inicio" "date",
    "orden" smallint DEFAULT 0 NOT NULL,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: recetas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."recetas" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."recetas_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: recuperaciones_password; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."recuperaciones_password" (
    "token_hash" character(64) NOT NULL,
    "usuario_id" integer NOT NULL,
    "expira_en" timestamp with time zone NOT NULL,
    "usado" boolean DEFAULT false NOT NULL,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: sede_servicios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."sede_servicios" (
    "sede_id" integer NOT NULL,
    "servicio_id" integer NOT NULL
);


--
-- Name: sedes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."sedes" (
    "id" integer NOT NULL,
    "nombre" character varying(120) NOT NULL,
    "direccion" character varying(200) NOT NULL,
    "localidad" character varying(120) DEFAULT ''::character varying NOT NULL,
    "referencia" character varying(200),
    "telefono" character varying(40) DEFAULT ''::character varying NOT NULL,
    "latitud" numeric(9,6),
    "longitud" numeric(9,6),
    "activo" boolean DEFAULT true NOT NULL,
    "orden" smallint DEFAULT 0 NOT NULL
);


--
-- Name: sedes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."sedes" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."sedes_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: servicios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."servicios" (
    "id" integer NOT NULL,
    "nombre" character varying(120) NOT NULL,
    "descripcion" "text",
    "duracion_min" smallint DEFAULT 30 NOT NULL,
    "precio" numeric(10,2) DEFAULT 0 NOT NULL,
    "icono" character varying(40) DEFAULT ''::character varying NOT NULL,
    "categoria" "public"."categoria_servicio" DEFAULT 'general'::"public"."categoria_servicio" NOT NULL,
    "especialidad" character varying(120),
    "estudio_sugerido" character varying(255),
    "derivacion_habilitada" boolean DEFAULT false NOT NULL,
    "activo" boolean DEFAULT true NOT NULL,
    "requiere_evaluacion" boolean DEFAULT false NOT NULL,
    "duracion_variable" boolean DEFAULT false NOT NULL,
    "mostrar_precio" boolean DEFAULT true NOT NULL,
    "condiciones" "text"
);


--
-- Name: servicios_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."servicios" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."servicios_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: sesiones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."sesiones" (
    "token_hash" character(64) NOT NULL,
    "usuario_id" integer NOT NULL,
    "expira_en" timestamp with time zone NOT NULL,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: suscripciones_push; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."suscripciones_push" (
    "id" integer NOT NULL,
    "usuario_id" integer NOT NULL,
    "endpoint" "text" NOT NULL,
    "p256dh" "text" NOT NULL,
    "auth" "text" NOT NULL,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: suscripciones_push_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."suscripciones_push" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."suscripciones_push_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: turnos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."turnos" (
    "id" integer NOT NULL,
    "mascota_id" integer NOT NULL,
    "servicio_id" integer NOT NULL,
    "veterinario_id" integer,
    "fecha" "date" NOT NULL,
    "hora" time without time zone NOT NULL,
    "duracion_min" smallint DEFAULT 30 NOT NULL,
    "estado" "public"."estado_turno" DEFAULT 'confirmado'::"public"."estado_turno" NOT NULL,
    "notas" "text",
    "es_especializado" boolean DEFAULT false NOT NULL,
    "especialidad" character varying(120),
    "estudio_solicitado" character varying(255),
    "sintomas_observados" "text",
    "tiene_estudios_previos" boolean DEFAULT false NOT NULL,
    "derivacion_id" integer,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL,
    "sede_id" integer
);


--
-- Name: turnos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."turnos" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."turnos_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."usuarios" (
    "id" integer NOT NULL,
    "nombre" character varying(120) NOT NULL,
    "email" character varying(190) NOT NULL,
    "password_hash" character varying(100) NOT NULL,
    "rol" "public"."rol_usuario" DEFAULT 'cliente'::"public"."rol_usuario" NOT NULL,
    "telefono" character varying(40) DEFAULT ''::character varying NOT NULL,
    "especialidad" character varying(120),
    "matricula" character varying(40),
    "foto" "text",
    "activo" boolean DEFAULT true NOT NULL,
    "creado_en" timestamp with time zone DEFAULT "now"() NOT NULL,
    "dni" character varying(12)
);


--
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."usuarios" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."usuarios_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: vacunas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE "public"."vacunas" (
    "id" integer NOT NULL,
    "mascota_id" integer NOT NULL,
    "nombre" character varying(120) NOT NULL,
    "fecha_aplicacion" "date",
    "fecha_refuerzo" "date"
);


--
-- Name: vacunas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE "public"."vacunas" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."vacunas_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Data for Name: adjuntos_clinicos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."adjuntos_clinicos" ("id", "consulta_id", "nombre", "categoria", "mime", "tamano_bytes", "url", "creado_en") FROM stdin;
1	4	Foto lesiones.jpg	Fotografía	image/jpeg	1258291	https://images.unsplash.com/photo-1552053831-71594a27632d?w=1200&q=80	2026-12-02 15:40:56.191736-03
\.


--
-- Data for Name: avisos_operativos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."avisos_operativos" ("usuario_id", "localidad") FROM stdin;
\.


--
-- Data for Name: centros_derivacion; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."centros_derivacion" ("id", "nombre", "direccion", "localidad", "telefono", "whatsapp", "horarios", "especialidades", "equipamiento", "medico_responsable", "distancia_estimada", "acepta_urgencias", "orden") FROM stdin;
tortuguitas-brochero	Centro Veterinario & Diagnóstico Tortuguitas	Calle Cura Brochero 1420 (e/ Moreno y Las Araucarias)	Tortuguitas, Gran Buenos Aires	(02320) 49-2210	+54 9 11 5566-7788	Lunes a Sábados 08:30 a 20:00 hs (Guardia de emergencias 24 hs)	["Cardiología Veterinaria & Electrocardiografía", "Ecocardiograma Doppler Color", "Radiología Digital de Alta Frecuencia", "Cirugía de Alta Complejidad"]	["Ecocardiograma Doppler Color Mindray Z60", "Equipo de Rayos X Digital Sedecal 500mA", "Monitor Multiparamétrico y Electrocardiógrafo Bistos", "Quirófano Especializado con Anestesia Inhalatoria"]	Dra. Silvina Morales (Cardióloga e Imagenóloga Veterinaria, MP 8.940)	12 minutos desde VetAnimal Del Viso	t	0
hospital-pilar	Hospital Veterinario de Alta Complejidad Pilar	Colectora Panamericana Ramal Pilar Km 50.5	Pilar, Gran Buenos Aires	(0230) 464-5500	+54 9 11 3322-1100	Atención Continua 24 Horas / 365 días	["Tomografía Computada Multicorte (TAC)", "Traumatología y Ortopedia Compleja", "Unidad de Terapia Intensiva (UTI)", "Cirugía Neurológica"]	["Tomógrafo Multicorte Siemens Somatom", "Quirófano Traumatológico con Arco en C Radioscópico", "Laboratorio de Gases y Electrolitos en Sangre"]	Dr. Gustavo Albarracín (Director Quirúrgico, MP 11.204)	15 minutos desde VetAnimal Del Viso	t	1
diagnostico-delviso	Laboratorio y Centro Integral Del Viso	Av. Madero (Ruta 26) 1280	Del Viso, Gran Buenos Aires	(02320) 47-1122	+54 9 11 4455-9988	Lunes a Viernes 08:00 a 19:00 hs · Sábados 08:30 a 14:00 hs	["Bioquímica Clínica Completa", "Citología y Anatomía Patológica", "Perfiles Hormonales e Inmunodiagnóstico"]	["Analizador Automático de Química Clínica", "Contador Hematológico Láser Veterinario"]	Dra. Romina Carballo (Bioquímica Veterinaria, MP 6.312)	5 minutos (Centro Del Viso)	f	2
\.


--
-- Data for Name: consultas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."consultas" ("id", "mascota_id", "veterinario_id", "fecha", "tipo", "titulo", "descripcion", "creado_en", "hora", "motivo_consulta", "antecedentes", "sintomas", "tiempo_evolucion", "examen_fisico", "temperatura", "frecuencia_cardiaca", "frecuencia_respiratoria", "presion_arterial", "peso", "hallazgos", "diagnostico", "observaciones", "recomendaciones", "proximo_control", "pautas_seguimiento", "turno_id", "actualizado_en") FROM stdin;
1	1	1	2024-05-15	CONTROL	Control Anual Preventivo	Paciente presenta excelente condición física. Se realizó examen físico completo, limpieza dental superficial y actualización de peso.	2024-05-15 11:00:00-03	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
2	1	2	2024-03-02	EMERGENCIA	Urgencia: Dermatitis Aguda	Reacción alérgica en zona abdominal. Se administró antihistamínico vía oral y se recetó pomada calmante por 7 días.	2024-03-02 16:20:00-03	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
3	1	1	2023-11-20	VACUNA	Vacunación Cuádruple	Aplicación de refuerzo anual sin complicaciones posteriores.	2023-11-20 10:15:00-03	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
4	1	1	2026-11-30	EMERGENCIA	Decaimiento, falta de apetito y dolor abdominal	Paciente ingresa por guardia con cuadro de prurito intenso, eritema y lesiones cutáneas en zona abdominal y torácica. Se observa decaimiento leve y anorexia de 12 horas de evolución.\n\nSe inicia tratamiento antihistamínico y corticoide, con buena respuesta clínica en la primera evaluación.	2026-11-30 15:10:00-03	14:30:00	Decaimiento, falta de apetito y dolor abdominal.	Antecedente de dermatitis alérgica (marzo 2024). Vacunación al día.	El tutor refiere que desde hace 24 horas se muestra decaída, con menor apetito y episodios de dolor abdominal. No se registran vómitos.	24 horas	Mucosas rosadas, tiempo de llenado capilar menor a 2 segundos. Dolor leve a la palpación abdominal craneal.	39.2	120	28	110/70	28.50	Prurito intenso, eritema y lesiones cutáneas en zona abdominal y torácica.	Dermatitis aguda alérgica con posible reacción sistémica de origen alimentario.	Se indica monitoreo domiciliario y control en 72 horas. Se sugiere investigar posible alergia alimentaria.	Dieta blanda, agua fresca a libre disposición y evitar paseos largos.	2026-12-03	Volver a consulta antes si presenta vómitos, fiebre mayor a 39,5 °C o empeoramiento de las lesiones.	\N	\N
\.


--
-- Data for Name: derivaciones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."derivaciones" ("id", "codigo", "mascota_id", "veterinario_emisor_id", "centro_destino_id", "edad", "peso", "especialidad_derivada", "estudio_solicitado", "motivo_derivacion", "sospecha_diagnostica", "resumen_clinico", "indicaciones_previas", "fecha_emision", "fecha_validez_hasta", "fecha_presentacion", "hora_presentacion", "estado", "creado_en") FROM stdin;
1	ORD-2026-TORT-0081	1	1	tortuguitas-brochero	4.0	28.50	Cardiología	Cardiografía / Ecocardiograma Doppler Color + Electrocardiograma	Falta de especialista cardiólogo en sede	Soplo sistólico grado III/VI en foco mitral en auscultación periódica. Se solicita valoración cardiológica para evaluar regurgitación mitral y descartar cardiopatía estructural antes de programar cirugía.	Canino normotenso, activo, sin episodios sincopales ni disnea en reposo. No recibe inotrópicos ni IECA actualmente.	Ayuno de 6 horas de sólidos. Presentar esta orden oficial emitida por VetAnimal en recepción del Centro Veterinario Tortuguitas en Calle Cura Brochero 1420.	2026-08-20	2026-09-20	\N	\N	activa	2026-08-20 11:30:00-03
2	ORD-2026-TORT-0082	1	2	tortuguitas-brochero	4.0	28.50	Radiología / Diagnóstico por Imágenes	Radiografía Digital de Columna Lumbo-Sacra y Pelvis (VD y Lateral)	Saturación de turnos / derivación prioritaria	Claudicación en miembro posterior derecho posterior a esfuerzo físico. Descartar espondilosis o displasia coxofemoral.	Molestia leve a la extensión pasiva de articulación de cadera derecha. Reflejos espinales normales.	Ayuno de 8 horas de sólidos ante eventual sedación para posicionamiento radiológico de precisión.	2026-08-28	2026-09-28	\N	\N	activa	2026-08-28 16:45:00-03
\.


--
-- Data for Name: estudios; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."estudios" ("id", "mascota_id", "nombre", "tipo", "fecha", "zona_anatomica", "imagen_url", "observaciones", "veterinario_id", "veterinario_nombre", "institucion", "resultado_url", "consulta_id", "estado", "profesional_area", "archivo_nombre") FROM stdin;
1	1	Radiografía Digital Torácica (VD y Lat)	Radiografía	2026-08-15	Tórax Frente y Perfil	https://images.unsplash.com/photo-1516549655169-df83a0774514?w=900&q=80	Evaluación cardiotorácica. Silueta cardíaca dentro de límites normales (Índice vertebral de Buchanan 9.5v). Parénquima pulmonar sin infiltrados alveolares ni efusión pleural.	1	Dr. Santiago Méndez (MP 14.280)	VetAnimal - Servicio de Radiología Digital	#	\N	FINALIZADO	\N	\N
2	1	Radiografía de Cadera & Pelvis (VD)	Radiografía	2026-06-10	Pelvis Ventrodorsal con Miembros Extendidos	https://images.unsplash.com/photo-1576086213369-97a306d36557?w=900&q=80	Estudio de articulaciones coxofemorales. Buena profundidad acetabular bilateral, sin remodelación ósea degenerativa ni osteofitos periacetabulares activos.	2	Dra. Martina Paz (MP 17.519)	VetAnimal - Servicio de Radiología Digital	#	\N	FINALIZADO	\N	\N
3	1	Ecocardiograma Doppler Color	Cardiología / ECG	2026-05-02	Región Cardíaca	https://images.unsplash.com/photo-1579154204601-01588f351e67?w=900&q=80	Interconsulta externa especializada. Flujo transvalvular laminar, ritmo regular sin ectopias. Fracción de acortamiento ventricular 35% (normofuncional).	1	Dra. Silvina Morales (MP 8.940)	Centro Veterinario Tortuguitas (Cura Brochero 1420)	#	\N	FINALIZADO	\N	\N
4	1	Hemograma y Bioquímica Completa	Laboratorio	2026-07-20	Muestra Sanguínea	\N	Recuento leucocitario normal. Función renal y hepática en valores basales normales. Apto para intervenciones programadas.	1	Dr. Santiago Méndez (MP 14.280)	VetAnimal - Laboratorio Central	#	\N	FINALIZADO	\N	\N
100	1	Hemograma completo	Laboratorio	2026-11-30	\N	\N	Leucocitosis leve con eosinofilia. Resto de los valores dentro del rango normal.	1	Dr. Santiago Méndez (MP 14.280)	VetAnimal - Sede Centro	#	4	FINALIZADO	Lab. Veterinario VetAnimal	\N
101	1	Radiografía abdominal	Radiografía	2026-11-30	Abdomen (VD y lateral)	https://images.unsplash.com/photo-1516549655169-df83a0774514?w=900&q=80	Sin cuerpos extraños ni signos de obstrucción. Distribución gaseosa normal.	1	Dr. Santiago Méndez (MP 14.280)	VetAnimal - Sede Centro	#	4	FINALIZADO	Imagenología Veterinaria	\N
102	1	Ecografía abdominal	Ecografía	2026-11-30	\N	\N	\N	1	Dr. Santiago Méndez (MP 14.280)	VetAnimal - Sede Centro	#	4	PENDIENTE	Dra. Lucía Ramírez (Diagnóstico por Imágenes)	\N
\.


--
-- Data for Name: horarios_veterinario; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."horarios_veterinario" ("id", "veterinario_id", "dia_semana", "hora_inicio", "hora_fin", "sede_id") FROM stdin;
1	1	1	08:30:00	20:00:00	1
2	1	2	08:30:00	20:00:00	1
3	1	3	08:30:00	20:00:00	1
4	1	4	08:30:00	20:00:00	1
5	1	5	08:30:00	20:00:00	1
6	1	6	08:30:00	20:00:00	1
7	2	1	09:00:00	18:00:00	1
8	2	3	09:00:00	18:00:00	1
9	2	5	09:00:00	18:00:00	1
10	2	2	09:00:00	17:00:00	2
11	2	4	09:00:00	17:00:00	2
12	2	6	09:00:00	17:00:00	2
\.


--
-- Data for Name: mascotas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."mascotas" ("id", "usuario_id", "nombre", "especie", "raza", "edad", "peso", "foto", "estado_salud", "alergias", "condiciones_cronicas", "activo", "codigo_qr", "qr_publico", "qr_mensaje", "qr_mostrar_telefono", "creado_en") FROM stdin;
1	3	Bella	Perro	Golden Retriever	4.0	28.50	https://images.unsplash.com/photo-1552053831-71594a27632d?w=500&q=80	Estable	Picaduras de Pulga, Polen	Ninguna diagnosticada a la fecha.	t	\N	t	\N	t	2024-01-10 10:00:00-03
2	3	Milo	Gato	Siamés / Pelo Corto	3.0	4.20	https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&q=80	Estable	Ninguna	Control preventivo de vías urinarias.	t	\N	t	\N	t	2024-03-15 14:30:00-03
3	3	Luna	Gato	Mestiza Carey / Tricolor	2.0	3.60	https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=500&q=80	Estable	Sensibilidad a pescados comerciales	Esterilizada. Vacunación completa.	t	\N	t	\N	t	2024-06-20 09:15:00-03
4	4	Simba	Gato	Europeo Atigrado Naranja	1.0	4.00	https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=500&q=80	Estable	Ninguna	Plan de vacunación inicial completado.	t	\N	t	\N	t	2025-01-12 11:20:00-03
5	4	Rocky	Perro	Boxer	5.0	31.00	https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=500&q=80	En tratamiento	Ninguna	Soplo sistólico en seguimiento. Derivado a Tortuguitas para ecocardiograma doppler.	t	\N	t	\N	t	2023-11-05 16:40:00-03
6	5	Oliver	Gato	British Shorthair Gris	4.0	5.20	https://images.unsplash.com/photo-1561948955-570b270e7c36?w=500&q=80	Estable	Ninguna	Profilaxis y limpieza dental programada.	t	\N	t	\N	t	2024-02-18 10:00:00-03
\.


--
-- Data for Name: operativos_moviles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."operativos_moviles" ("id", "titulo", "organizador", "servicios", "fecha", "hora_inicio", "hora_fin", "direccion", "localidad", "latitud", "longitud", "requisitos", "creado_en", "recordatorio_enviado_en") FROM stdin;
1	Quirófano móvil de castración	Programa municipal de zoonosis (dato de ejemplo)	Castración gratuita de perros y gatos	2026-12-06	08:00:00	13:00:00	Plaza central de Del Viso	Del Viso	-34.450200	-58.796800	Ayuno de 12 horas de sólidos y 6 de agua. Perros con collar y correa, gatos en transportadora o bolso cerrado. Llevar una manta y el DNI.	2026-12-02 15:40:56.191736-03	\N
2	Jornada de vacunación antirrábica	Programa municipal de zoonosis (dato de ejemplo)	Vacunación antirrábica gratuita y desparasitación	2026-12-11	10:00:00	15:00:00	Plaza 12 de Octubre	Pilar	-34.458700	-58.913900	Animales mayores de 3 meses. Se atiende por orden de llegada.	2026-12-02 15:40:56.191736-03	\N
3	Veterinaria móvil: castración y vacunación	Programa municipal de zoonosis (dato de ejemplo)	Castración con turno previo y vacunación antirrábica	2026-12-18	09:00:00	14:00:00	Sociedad de fomento del barrio, frente a la estación	Tortuguitas	-34.470600	-58.756100	Ayuno de 12 horas para castración. Los turnos se entregan en el lugar desde las 8:30.	2026-12-02 15:40:56.191736-03	\N
\.


--
-- Data for Name: ordenes_medicas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."ordenes_medicas" ("id", "consulta_id", "indicacion", "frecuencia", "duracion", "estado", "fecha_inicio", "orden", "creado_en") FROM stdin;
1	4	Reposo y baja actividad física	Continua	7 días	VIGENTE	2026-11-30	0	2026-12-02 15:40:56.191736-03
2	4	Control de temperatura	Cada 8 horas	3 días	VIGENTE	2026-11-30	1	2026-12-02 15:40:56.191736-03
3	4	Hidratación (agua fresca y acceso libre)	Continua	7 días	VIGENTE	2026-11-30	2	2026-12-02 15:40:56.191736-03
\.


--
-- Data for Name: pagos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."pagos" ("id", "pedido_id", "proveedor", "referencia", "monto", "cuotas", "tarjeta_marca", "tarjeta_ultimos4", "titular", "creado_en") FROM stdin;
\.


--
-- Data for Name: pedido_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."pedido_items" ("id", "pedido_id", "producto_id", "cantidad", "precio_unitario", "producto_nombre", "producto_imagen", "requiere_receta") FROM stdin;
\.


--
-- Data for Name: pedidos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."pedidos" ("id", "usuario_id", "total", "estado", "entrega", "direccion_envio", "telefono_contacto", "creado_en") FROM stdin;
\.


--
-- Data for Name: productos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."productos" ("id", "nombre", "categoria", "etiqueta", "descripcion", "precio", "requiere_receta", "stock", "imagen") FROM stdin;
1	Royal Canin Mini Adult (Bolsa 7.5 kg)	Nutrición y Alimento	PREMIUM	Alimento completo y balanceado para perros adultos de razas pequeñas. Enriquecido con EPA/DHA.	48.50	f	35	https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400&q=80
2	Champú Medicado Clorhexidina & Ketoconazol (250 ml)	Bienestar y Estética	DERMATOLOGÍA	Champú antiséptico y antifúngico para el tratamiento de dermatitis bacterianas y fúngicas en caninos y felinos.	19.80	f	50	https://images.unsplash.com/photo-1583947581924-860bda6a26df?w=400&q=80
3	Champú Hipoalergénico de Avena & Aloe Vera (500 ml)	Bienestar y Estética	PIEL SENSIBLE	Fórmula ultra suave con pH neutro. Hidrata y calma la piel con prurito sin irritar los ojos.	15.50	f	45	https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80
4	Pro Plan Puppy Cachorro OptiStart (Bolsa 15 kg)	Nutrición y Alimento	CACHORROS	Nutrición avanzada con calostro materno para fortalecer el sistema inmunológico y el desarrollo óseo.	82.00	f	20	https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?w=400&q=80
5	Hills Prescription Diet Metabolic Gatos (Bolsa 3 kg)	Nutrición y Alimento	RECETADO	Alimento clínico especializado para el control de peso y soporte articular en felinos.	44.00	t	18	https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400&q=80
6	Bravecto Comprimido Masticable (10 a 20 kg)	Pulgas y Garrapatas	PROTECCIÓN 12 SEMANAS	Tratamiento y prevención sistémica de infestaciones por pulgas y garrapatas durante 3 meses completos.	36.90	f	60	https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80
7	NexGard Spectra Antiparasitario Completo (3.5 a 7.5 kg)	Pulgas y Garrapatas	PROTECCIÓN TOTAL	Tableta masticable sabor carne. Protege contra pulgas, garrapatas, sarna y parásitos intestinales.	31.50	f	40	https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80
8	Condroprotector Articular con Colágeno & Glucosamina (90 comp.)	Medicamentos	SUPLEMENTO	Fórmula articular para perros mayores o con displasia de cadera. Estimula la regeneración del cartílago.	29.90	f	30	https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&q=80
\.


--
-- Data for Name: recetas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."recetas" ("id", "consulta_id", "medicamento", "dosis", "via", "frecuencia", "duracion", "indicaciones", "estado", "fecha_inicio", "orden", "creado_en") FROM stdin;
1	4	Cetirizina (antihistamínico)	1 mg/kg (28,5 mg)	Oral	Cada 12 horas	5 días	\N	VIGENTE	2026-11-30	0	2026-12-02 15:40:56.191736-03
2	4	Prednisolona (corticoide)	0,5 mg/kg (14 mg)	Oral	Cada 24 horas	5 días	\N	VIGENTE	2026-11-30	1	2026-12-02 15:40:56.191736-03
3	4	Omeprazol (protector gástrico)	1 mg/kg (28,5 mg)	Oral	Cada 24 horas	7 días	\N	VIGENTE	2026-11-30	2	2026-12-02 15:40:56.191736-03
\.


--
-- Data for Name: recuperaciones_password; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."recuperaciones_password" ("token_hash", "usuario_id", "expira_en", "usado", "creado_en") FROM stdin;
\.


--
-- Data for Name: sede_servicios; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."sede_servicios" ("sede_id", "servicio_id") FROM stdin;
1	1
1	2
1	3
1	4
1	5
1	6
1	7
1	8
2	1
2	3
2	4
2	7
\.


--
-- Data for Name: sedes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."sedes" ("id", "nombre", "direccion", "localidad", "referencia", "telefono", "latitud", "longitud", "activo", "orden") FROM stdin;
1	VetAnimal — Sede Centro	Av. Eduardo Madero 1250	Del Viso, Pilar	A media cuadra de la estación Del Viso	11 6426-0688	-34.449700	-58.789500	t	1
2	VetAnimal — Sede Norte	Av. Constitución 4789	Tortuguitas, Malvinas Argentinas	Frente a la plaza de Tortuguitas	11 6426-0699	-34.471400	-58.755900	t	2
\.


--
-- Data for Name: servicios; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."servicios" ("id", "nombre", "descripcion", "duracion_min", "precio", "icono", "categoria", "especialidad", "estudio_sugerido", "derivacion_habilitada", "activo", "requiere_evaluacion", "duracion_variable", "mostrar_precio", "condiciones") FROM stdin;
1	Chequeo General	Consulta médica preventiva estándar de 30 minutos	30	25.00	heart	general	\N	\N	f	t	f	f	t	\N
2	Cirugía Avanzada	Salas quirúrgicas con bloque extendido y monitoreo multiparamétrico	90	250.00	scalpel	general	\N	\N	f	t	t	f	f	Requiere una consulta de evaluación prequirúrgica previa. El presupuesto se define en esa consulta.
3	Diagnósticos de Laboratorio	Análisis clínicos bioquímicos, hemogramas y sedimentos	45	60.00	flask	general	\N	\N	f	t	f	t	t	La duración depende del estudio. Para análisis de sangre, ayuno de 8 horas.
4	Vacunación & Desparasitación	Aplicación de vacunas quíntuple, séxtuple y antirrábica oficial	20	18.00	syringe	general	\N	\N	f	t	f	f	t	\N
5	Cardiografía & Ecocardiograma Doppler	Estudio cardiológico completo, ECG de 12 derivaciones y Doppler color. Sujeto a derivación e interconsulta especializada.	45	85.00	heart-pulse	especializado	Cardiología	Cardiografía / Ecocardiograma Doppler Color + Electrocardiograma de 12 derivaciones	t	t	f	f	t	Puede requerir derivación a un centro de la red si el especialista no está disponible.
6	Radiología Digital de Alta Frecuencia	Placas radiológicas HD contrastadas con informe médico oficial y visor negatoscopio digital.	40	70.00	scan	especializado	Radiología / Diagnóstico por Imágenes	Radiografía Digital de Tórax / Columna / Miembros en Alta Resolución	t	t	f	f	t	Puede requerir sedación: ayuno de 8 horas. Sujeto a derivación.
7	Ecografía Doppler Abdominal & Vascular	Evaluación ecográfica especializada de parénquima de órganos internos y flujos hemodinámicos.	40	75.00	activity	especializado	Ecografía Doppler	Ecografía Abdominal Completa con Mapeo Doppler Vascular	t	t	f	f	t	Ayuno de 6 horas y vejiga llena. Sujeto a derivación.
8	Traumatología & Ortopedia Quirúrgica	Interconsulta ortopédica, análisis dinámico de marcha, articulaciones y lesiones ligamentarias.	50	90.00	bone	especializado	Traumatología Compleja	Evaluación traumatológica especializada con estudios radiológicos dinámicos	t	t	t	f	t	Traer estudios radiológicos previos si los tiene. Sujeto a derivación.
\.


--
-- Data for Name: sesiones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."sesiones" ("token_hash", "usuario_id", "expira_en", "creado_en") FROM stdin;
\.


--
-- Data for Name: suscripciones_push; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."suscripciones_push" ("id", "usuario_id", "endpoint", "p256dh", "auth", "creado_en") FROM stdin;
\.


--
-- Data for Name: turnos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."turnos" ("id", "mascota_id", "servicio_id", "veterinario_id", "fecha", "hora", "duracion_min", "estado", "notas", "es_especializado", "especialidad", "estudio_solicitado", "sintomas_observados", "tiene_estudios_previos", "derivacion_id", "creado_en", "sede_id") FROM stdin;
1	1	1	1	2026-08-15	10:00:00	30	confirmado	Consulta de rutina preventiva.	f	\N	\N	\N	f	\N	2026-08-01 12:00:00-03	1
2	1	4	2	2026-08-20	11:30:00	20	confirmado	Refuerzo anual.	f	\N	\N	\N	f	\N	2026-08-05 14:30:00-03	1
3	1	5	1	2026-09-18	10:30:00	45	confirmado	Sospecha de soplo sistólico, fatiga tras ejercicio ligero.	t	Cardiología	Cardiografía / Ecocardiograma Doppler Color + ECG	Tos nocturna intermitente, jadeo excesivo en reposo.	f	\N	2026-09-02 11:00:00-03	1
\.


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."usuarios" ("id", "nombre", "email", "password_hash", "rol", "telefono", "especialidad", "matricula", "foto", "activo", "creado_en", "dni") FROM stdin;
1	Dr. Santiago Méndez (Admin)	admin@vetanimal.com	$2b$10$wnujvyIl8Recvvg8B8XUcuVFfDVtP9pvtDQ4mnN63H1xJwarz64OW	veterinario	11-6426-0688	Medicina General y Cirugía	MP 14.280	https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200&q=80	t	2026-12-02 15:40:56.191736-03	22345678
2	Dra. Martina Paz	martina.paz@vetanimal.com	$2b$10$U7gvMqDJgRzRwVo.Y0hXuOa4EXni7vaRK2sC57fInkwU03BJQWwpe	veterinario	11-4000-1001	Emergencias y Cuidados Críticos	MP 17.519	https://images.unsplash.com/photo-1594824813566-78809a712f5a?w=200&q=80	t	2026-12-02 15:40:56.191736-03	30111222
3	Agustina Gómez	agustina.gomez@example.com	$2b$10$VKWg0LPAtgqBcdDQnrLZIetRWdRmbQxBd.vmhI/W3vPCMOe9iOF7S	cliente	11-5555-2222	\N	\N	https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80	t	2026-12-02 15:40:56.191736-03	28456789
4	Carlos Bianchi	carlos.bianchi@example.com	$2b$10$A/NG55ACnvop.BbnR6peROg70n2kTMpnMyqrdCuoVbDfTj1jN.egK	cliente	11-4433-2211	\N	\N	https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80	t	2026-12-02 15:40:56.191736-03	31987654
5	Valeria Rossi	valeria.rossi@example.com	$2b$10$JUm4C3FCruY.VSLZmFKKHuWaZOM5IHfdAL.OKEzC8/nTH4RiNvhx.	cliente	11-6677-8899	\N	\N	https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80	t	2026-12-02 15:40:56.191736-03	35123456
\.


--
-- Data for Name: vacunas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY "public"."vacunas" ("id", "mascota_id", "nombre", "fecha_aplicacion", "fecha_refuerzo") FROM stdin;
1	1	Antirrábica	2025-05-15	2026-05-15
2	1	DHPP (Quíntuple)	2025-11-20	2026-11-20
3	1	Giardia	2023-04-10	2024-04-10
\.


--
-- Name: adjuntos_clinicos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."adjuntos_clinicos_id_seq"', 2, false);


--
-- Name: consultas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."consultas_id_seq"', 5, false);


--
-- Name: derivaciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."derivaciones_id_seq"', 3, false);


--
-- Name: estudios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."estudios_id_seq"', 103, false);


--
-- Name: horarios_veterinario_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."horarios_veterinario_id_seq"', 13, false);


--
-- Name: mascotas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."mascotas_id_seq"', 7, false);


--
-- Name: operativos_moviles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."operativos_moviles_id_seq"', 4, false);


--
-- Name: ordenes_medicas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."ordenes_medicas_id_seq"', 4, false);


--
-- Name: pagos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."pagos_id_seq"', 1, false);


--
-- Name: pedido_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."pedido_items_id_seq"', 1, false);


--
-- Name: pedidos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."pedidos_id_seq"', 1001, false);


--
-- Name: productos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."productos_id_seq"', 9, false);


--
-- Name: recetas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."recetas_id_seq"', 4, false);


--
-- Name: sedes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."sedes_id_seq"', 3, false);


--
-- Name: servicios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."servicios_id_seq"', 9, false);


--
-- Name: suscripciones_push_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."suscripciones_push_id_seq"', 1, false);


--
-- Name: turnos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."turnos_id_seq"', 4, false);


--
-- Name: usuarios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."usuarios_id_seq"', 6, false);


--
-- Name: vacunas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('"public"."vacunas_id_seq"', 4, false);


--
-- Name: adjuntos_clinicos adjuntos_clinicos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."adjuntos_clinicos"
    ADD CONSTRAINT "adjuntos_clinicos_pkey" PRIMARY KEY ("id");


--
-- Name: avisos_operativos avisos_operativos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."avisos_operativos"
    ADD CONSTRAINT "avisos_operativos_pkey" PRIMARY KEY ("usuario_id", "localidad");


--
-- Name: centros_derivacion centros_derivacion_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."centros_derivacion"
    ADD CONSTRAINT "centros_derivacion_pkey" PRIMARY KEY ("id");


--
-- Name: consultas consultas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."consultas"
    ADD CONSTRAINT "consultas_pkey" PRIMARY KEY ("id");


--
-- Name: derivaciones derivaciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."derivaciones"
    ADD CONSTRAINT "derivaciones_pkey" PRIMARY KEY ("id");


--
-- Name: estudios estudios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."estudios"
    ADD CONSTRAINT "estudios_pkey" PRIMARY KEY ("id");


--
-- Name: horarios_veterinario horarios_veterinario_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."horarios_veterinario"
    ADD CONSTRAINT "horarios_veterinario_pkey" PRIMARY KEY ("id");


--
-- Name: mascotas mascotas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."mascotas"
    ADD CONSTRAINT "mascotas_pkey" PRIMARY KEY ("id");


--
-- Name: operativos_moviles operativos_moviles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."operativos_moviles"
    ADD CONSTRAINT "operativos_moviles_pkey" PRIMARY KEY ("id");


--
-- Name: ordenes_medicas ordenes_medicas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."ordenes_medicas"
    ADD CONSTRAINT "ordenes_medicas_pkey" PRIMARY KEY ("id");


--
-- Name: pagos pagos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."pagos"
    ADD CONSTRAINT "pagos_pkey" PRIMARY KEY ("id");


--
-- Name: pedido_items pedido_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."pedido_items"
    ADD CONSTRAINT "pedido_items_pkey" PRIMARY KEY ("id");


--
-- Name: pedidos pedidos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."pedidos"
    ADD CONSTRAINT "pedidos_pkey" PRIMARY KEY ("id");


--
-- Name: productos productos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."productos"
    ADD CONSTRAINT "productos_pkey" PRIMARY KEY ("id");


--
-- Name: recetas recetas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."recetas"
    ADD CONSTRAINT "recetas_pkey" PRIMARY KEY ("id");


--
-- Name: recuperaciones_password recuperaciones_password_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."recuperaciones_password"
    ADD CONSTRAINT "recuperaciones_password_pkey" PRIMARY KEY ("token_hash");


--
-- Name: sede_servicios sede_servicios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."sede_servicios"
    ADD CONSTRAINT "sede_servicios_pkey" PRIMARY KEY ("sede_id", "servicio_id");


--
-- Name: sedes sedes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."sedes"
    ADD CONSTRAINT "sedes_pkey" PRIMARY KEY ("id");


--
-- Name: servicios servicios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."servicios"
    ADD CONSTRAINT "servicios_pkey" PRIMARY KEY ("id");


--
-- Name: sesiones sesiones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."sesiones"
    ADD CONSTRAINT "sesiones_pkey" PRIMARY KEY ("token_hash");


--
-- Name: suscripciones_push suscripciones_push_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."suscripciones_push"
    ADD CONSTRAINT "suscripciones_push_pkey" PRIMARY KEY ("id");


--
-- Name: turnos turnos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."turnos"
    ADD CONSTRAINT "turnos_pkey" PRIMARY KEY ("id");


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."usuarios"
    ADD CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id");


--
-- Name: vacunas vacunas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."vacunas"
    ADD CONSTRAINT "vacunas_pkey" PRIMARY KEY ("id");


--
-- Name: idx_adjuntos_consulta; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_adjuntos_consulta" ON "public"."adjuntos_clinicos" USING "btree" ("consulta_id");


--
-- Name: idx_avisos_localidad; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_avisos_localidad" ON "public"."avisos_operativos" USING "btree" ("localidad");


--
-- Name: idx_consultas_mascota; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_consultas_mascota" ON "public"."consultas" USING "btree" ("mascota_id");


--
-- Name: idx_derivaciones_mascota; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_derivaciones_mascota" ON "public"."derivaciones" USING "btree" ("mascota_id");


--
-- Name: idx_estudios_consulta; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_estudios_consulta" ON "public"."estudios" USING "btree" ("consulta_id");


--
-- Name: idx_estudios_mascota; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_estudios_mascota" ON "public"."estudios" USING "btree" ("mascota_id");


--
-- Name: idx_horarios_veterinario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_horarios_veterinario" ON "public"."horarios_veterinario" USING "btree" ("veterinario_id", "dia_semana");


--
-- Name: idx_mascotas_nombre; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_mascotas_nombre" ON "public"."mascotas" USING "btree" ("lower"(("nombre")::"text"));


--
-- Name: idx_mascotas_usuario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_mascotas_usuario" ON "public"."mascotas" USING "btree" ("usuario_id");


--
-- Name: idx_operativos_fecha; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_operativos_fecha" ON "public"."operativos_moviles" USING "btree" ("fecha");


--
-- Name: idx_ordenes_medicas_consulta; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_ordenes_medicas_consulta" ON "public"."ordenes_medicas" USING "btree" ("consulta_id");


--
-- Name: idx_pedido_items_pedido; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_pedido_items_pedido" ON "public"."pedido_items" USING "btree" ("pedido_id");


--
-- Name: idx_pedidos_usuario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_pedidos_usuario" ON "public"."pedidos" USING "btree" ("usuario_id");


--
-- Name: idx_recetas_consulta; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_recetas_consulta" ON "public"."recetas" USING "btree" ("consulta_id");


--
-- Name: idx_recuperaciones_usuario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_recuperaciones_usuario" ON "public"."recuperaciones_password" USING "btree" ("usuario_id");


--
-- Name: idx_sesiones_usuario; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_sesiones_usuario" ON "public"."sesiones" USING "btree" ("usuario_id");


--
-- Name: idx_turnos_fecha; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_turnos_fecha" ON "public"."turnos" USING "btree" ("fecha");


--
-- Name: idx_turnos_mascota; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_turnos_mascota" ON "public"."turnos" USING "btree" ("mascota_id");


--
-- Name: idx_turnos_sede; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_turnos_sede" ON "public"."turnos" USING "btree" ("sede_id", "fecha");


--
-- Name: idx_usuarios_nombre; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_usuarios_nombre" ON "public"."usuarios" USING "btree" ("lower"(("nombre")::"text"));


--
-- Name: idx_vacunas_mascota; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "idx_vacunas_mascota" ON "public"."vacunas" USING "btree" ("mascota_id");


--
-- Name: uq_derivaciones_codigo; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "uq_derivaciones_codigo" ON "public"."derivaciones" USING "btree" ("codigo");


--
-- Name: uq_mascotas_codigo_qr; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "uq_mascotas_codigo_qr" ON "public"."mascotas" USING "btree" ("codigo_qr");


--
-- Name: uq_pagos_pedido; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "uq_pagos_pedido" ON "public"."pagos" USING "btree" ("pedido_id");


--
-- Name: uq_pagos_referencia; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "uq_pagos_referencia" ON "public"."pagos" USING "btree" ("referencia");


--
-- Name: uq_suscripciones_push_endpoint; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "uq_suscripciones_push_endpoint" ON "public"."suscripciones_push" USING "btree" ("endpoint");


--
-- Name: uq_turnos_horario; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "uq_turnos_horario" ON "public"."turnos" USING "btree" ("veterinario_id", "fecha", "hora") WHERE ("estado" <> 'cancelado'::"public"."estado_turno");


--
-- Name: uq_usuarios_dni; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "uq_usuarios_dni" ON "public"."usuarios" USING "btree" ("dni") WHERE (("dni" IS NOT NULL) AND (("dni")::"text" <> ''::"text"));


--
-- Name: uq_usuarios_email; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "uq_usuarios_email" ON "public"."usuarios" USING "btree" ("email");


--
-- Name: adjuntos_clinicos adjuntos_clinicos_consulta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."adjuntos_clinicos"
    ADD CONSTRAINT "adjuntos_clinicos_consulta_id_fkey" FOREIGN KEY ("consulta_id") REFERENCES "public"."consultas"("id") ON DELETE CASCADE;


--
-- Name: avisos_operativos avisos_operativos_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."avisos_operativos"
    ADD CONSTRAINT "avisos_operativos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE CASCADE;


--
-- Name: consultas consultas_mascota_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."consultas"
    ADD CONSTRAINT "consultas_mascota_id_fkey" FOREIGN KEY ("mascota_id") REFERENCES "public"."mascotas"("id");


--
-- Name: consultas consultas_turno_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."consultas"
    ADD CONSTRAINT "consultas_turno_id_fkey" FOREIGN KEY ("turno_id") REFERENCES "public"."turnos"("id") ON DELETE SET NULL;


--
-- Name: consultas consultas_veterinario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."consultas"
    ADD CONSTRAINT "consultas_veterinario_id_fkey" FOREIGN KEY ("veterinario_id") REFERENCES "public"."usuarios"("id") ON DELETE SET NULL;


--
-- Name: derivaciones derivaciones_centro_destino_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."derivaciones"
    ADD CONSTRAINT "derivaciones_centro_destino_id_fkey" FOREIGN KEY ("centro_destino_id") REFERENCES "public"."centros_derivacion"("id");


--
-- Name: derivaciones derivaciones_mascota_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."derivaciones"
    ADD CONSTRAINT "derivaciones_mascota_id_fkey" FOREIGN KEY ("mascota_id") REFERENCES "public"."mascotas"("id");


--
-- Name: derivaciones derivaciones_veterinario_emisor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."derivaciones"
    ADD CONSTRAINT "derivaciones_veterinario_emisor_id_fkey" FOREIGN KEY ("veterinario_emisor_id") REFERENCES "public"."usuarios"("id");


--
-- Name: estudios estudios_consulta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."estudios"
    ADD CONSTRAINT "estudios_consulta_id_fkey" FOREIGN KEY ("consulta_id") REFERENCES "public"."consultas"("id") ON DELETE SET NULL;


--
-- Name: estudios estudios_mascota_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."estudios"
    ADD CONSTRAINT "estudios_mascota_id_fkey" FOREIGN KEY ("mascota_id") REFERENCES "public"."mascotas"("id");


--
-- Name: estudios estudios_veterinario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."estudios"
    ADD CONSTRAINT "estudios_veterinario_id_fkey" FOREIGN KEY ("veterinario_id") REFERENCES "public"."usuarios"("id") ON DELETE SET NULL;


--
-- Name: horarios_veterinario horarios_veterinario_sede_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."horarios_veterinario"
    ADD CONSTRAINT "horarios_veterinario_sede_id_fkey" FOREIGN KEY ("sede_id") REFERENCES "public"."sedes"("id") ON DELETE SET NULL;


--
-- Name: horarios_veterinario horarios_veterinario_veterinario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."horarios_veterinario"
    ADD CONSTRAINT "horarios_veterinario_veterinario_id_fkey" FOREIGN KEY ("veterinario_id") REFERENCES "public"."usuarios"("id") ON DELETE CASCADE;


--
-- Name: mascotas mascotas_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."mascotas"
    ADD CONSTRAINT "mascotas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id");


--
-- Name: ordenes_medicas ordenes_medicas_consulta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."ordenes_medicas"
    ADD CONSTRAINT "ordenes_medicas_consulta_id_fkey" FOREIGN KEY ("consulta_id") REFERENCES "public"."consultas"("id") ON DELETE CASCADE;


--
-- Name: pagos pagos_pedido_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."pagos"
    ADD CONSTRAINT "pagos_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE CASCADE;


--
-- Name: pedido_items pedido_items_pedido_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."pedido_items"
    ADD CONSTRAINT "pedido_items_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE CASCADE;


--
-- Name: pedido_items pedido_items_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."pedido_items"
    ADD CONSTRAINT "pedido_items_producto_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "public"."productos"("id") ON DELETE SET NULL;


--
-- Name: pedidos pedidos_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."pedidos"
    ADD CONSTRAINT "pedidos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id");


--
-- Name: recetas recetas_consulta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."recetas"
    ADD CONSTRAINT "recetas_consulta_id_fkey" FOREIGN KEY ("consulta_id") REFERENCES "public"."consultas"("id") ON DELETE CASCADE;


--
-- Name: recuperaciones_password recuperaciones_password_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."recuperaciones_password"
    ADD CONSTRAINT "recuperaciones_password_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE CASCADE;


--
-- Name: sede_servicios sede_servicios_sede_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."sede_servicios"
    ADD CONSTRAINT "sede_servicios_sede_id_fkey" FOREIGN KEY ("sede_id") REFERENCES "public"."sedes"("id") ON DELETE CASCADE;


--
-- Name: sede_servicios sede_servicios_servicio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."sede_servicios"
    ADD CONSTRAINT "sede_servicios_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "public"."servicios"("id") ON DELETE CASCADE;


--
-- Name: sesiones sesiones_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."sesiones"
    ADD CONSTRAINT "sesiones_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE CASCADE;


--
-- Name: suscripciones_push suscripciones_push_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."suscripciones_push"
    ADD CONSTRAINT "suscripciones_push_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE CASCADE;


--
-- Name: turnos turnos_derivacion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."turnos"
    ADD CONSTRAINT "turnos_derivacion_id_fkey" FOREIGN KEY ("derivacion_id") REFERENCES "public"."derivaciones"("id") ON DELETE SET NULL;


--
-- Name: turnos turnos_mascota_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."turnos"
    ADD CONSTRAINT "turnos_mascota_id_fkey" FOREIGN KEY ("mascota_id") REFERENCES "public"."mascotas"("id");


--
-- Name: turnos turnos_sede_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."turnos"
    ADD CONSTRAINT "turnos_sede_id_fkey" FOREIGN KEY ("sede_id") REFERENCES "public"."sedes"("id") ON DELETE SET NULL;


--
-- Name: turnos turnos_servicio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."turnos"
    ADD CONSTRAINT "turnos_servicio_id_fkey" FOREIGN KEY ("servicio_id") REFERENCES "public"."servicios"("id");


--
-- Name: turnos turnos_veterinario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."turnos"
    ADD CONSTRAINT "turnos_veterinario_id_fkey" FOREIGN KEY ("veterinario_id") REFERENCES "public"."usuarios"("id") ON DELETE SET NULL;


--
-- Name: vacunas vacunas_mascota_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY "public"."vacunas"
    ADD CONSTRAINT "vacunas_mascota_id_fkey" FOREIGN KEY ("mascota_id") REFERENCES "public"."mascotas"("id");


--
-- Name: adjuntos_clinicos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."adjuntos_clinicos" ENABLE ROW LEVEL SECURITY;

--
-- Name: avisos_operativos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."avisos_operativos" ENABLE ROW LEVEL SECURITY;

--
-- Name: centros_derivacion; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."centros_derivacion" ENABLE ROW LEVEL SECURITY;

--
-- Name: consultas; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."consultas" ENABLE ROW LEVEL SECURITY;

--
-- Name: derivaciones; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."derivaciones" ENABLE ROW LEVEL SECURITY;

--
-- Name: estudios; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."estudios" ENABLE ROW LEVEL SECURITY;

--
-- Name: horarios_veterinario; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."horarios_veterinario" ENABLE ROW LEVEL SECURITY;

--
-- Name: mascotas; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."mascotas" ENABLE ROW LEVEL SECURITY;

--
-- Name: operativos_moviles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."operativos_moviles" ENABLE ROW LEVEL SECURITY;

--
-- Name: ordenes_medicas; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."ordenes_medicas" ENABLE ROW LEVEL SECURITY;

--
-- Name: pagos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."pagos" ENABLE ROW LEVEL SECURITY;

--
-- Name: pedido_items; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."pedido_items" ENABLE ROW LEVEL SECURITY;

--
-- Name: pedidos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."pedidos" ENABLE ROW LEVEL SECURITY;

--
-- Name: productos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."productos" ENABLE ROW LEVEL SECURITY;

--
-- Name: recetas; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."recetas" ENABLE ROW LEVEL SECURITY;

--
-- Name: recuperaciones_password; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."recuperaciones_password" ENABLE ROW LEVEL SECURITY;

--
-- Name: sede_servicios; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."sede_servicios" ENABLE ROW LEVEL SECURITY;

--
-- Name: sedes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."sedes" ENABLE ROW LEVEL SECURITY;

--
-- Name: servicios; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."servicios" ENABLE ROW LEVEL SECURITY;

--
-- Name: sesiones; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."sesiones" ENABLE ROW LEVEL SECURITY;

--
-- Name: suscripciones_push; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."suscripciones_push" ENABLE ROW LEVEL SECURITY;

--
-- Name: turnos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."turnos" ENABLE ROW LEVEL SECURITY;

--
-- Name: usuarios; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."usuarios" ENABLE ROW LEVEL SECURITY;

--
-- Name: vacunas; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."vacunas" ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--


