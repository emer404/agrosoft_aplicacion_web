import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import type {
  DashboardRepositoryPort,
  PeriodoDashboard,
  ResumenDashboard,
} from '../../domain/ports/dashboard-repository.port';

const aNumero = (valor: unknown): number => {
  const numero = Number(valor ?? 0);
  return Number.isFinite(numero) ? numero : 0;
};

const primeraMayuscula = (valor: string): string =>
  valor ? valor.charAt(0).toUpperCase() + valor.slice(1).toLowerCase() : valor;

@Injectable()
export class DashboardTypeOrmRepository implements DashboardRepositoryPort {
  constructor(private readonly dataSource: DataSource) {}

  async obtenerResumen(periodo: PeriodoDashboard): Promise<ResumenDashboard> {
    const dias = periodo === 'hoy' ? 0 : periodo === 'semana' ? 6 : 29;

    // fecha_registro / fecha_actualizacion son timestamp sin zona que guardan
    // la hora UTC (Postgres del servidor está en UTC): para obtener la fecha
    // en Bogotá primero se interpretan en UTC y luego se convierten.
    // La fecha que se expone va en ISO 8601 con sufijo Z para que el frontend
    // la lea como instante UTC y no como hora local.
    // CURRENT_TIMESTAMP sí es timestamptz: su conversión a Bogotá ya es correcta.

    const [lotesFilas, areaFilas, cultivosActivosFilas, insumosFilas, alertasFilas, actividadFilas, tareasFilas, riegoFilas] =
      await Promise.all([
        this.dataSource.query(
          `
            SELECT
              COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE estado = 'Activo')::int AS activos
            FROM lotes
            WHERE deleted_at IS NULL
          `,
          [],
        ),
        this.dataSource.query(
          `
            SELECT "tipoCultivo" AS nombre, COALESCE(SUM("areaSembrada"), 0) AS hectareas
            FROM cultivos
            WHERE deleted_at IS NULL
              AND estado <> 'Cosechado'
            GROUP BY "tipoCultivo"
            ORDER BY hectareas DESC
          `,
          [],
        ),
        this.dataSource.query(
          `
            SELECT COUNT(*)::int AS total
            FROM cultivos
            WHERE deleted_at IS NULL
              AND estado <> 'Cosechado'
          `,
          [],
        ),
        this.dataSource.query(
          `
            SELECT id, nombre, "stockUso" AS stock, "unidadUso" AS unidad
            FROM insumos
            WHERE deleted_at IS NULL
              AND "stockUso" <= 0
            ORDER BY nombre ASC
            LIMIT 20
          `,
          [],
        ),
        this.dataSource.query(
          `
            SELECT
              id,
              nombre,
              "tipoEpa" AS tipo,
              severidad,
              incidencia,
              "cultivosAfectados"[1] AS cultivo,
              "ultimaDeteccion"::text AS ultima_deteccion
            FROM epas
            WHERE deleted_at IS NULL
              -- Las EPA sin fecha de detección se consideran activas: hay
              -- registros históricos con ultimaDeteccion NULL que, si se
              -- exigiera la fecha, nunca aparecerían como alerta. Las nuevas
              -- ya nacen con la fecha de registro (ver Epa.crear).
              AND (
                "ultimaDeteccion" IS NULL
                OR (
                  "ultimaDeteccion" >= ((CURRENT_TIMESTAMP AT TIME ZONE 'America/Bogota')::date - $1::int)
                  AND "ultimaDeteccion" <= ((CURRENT_TIMESTAMP AT TIME ZONE 'America/Bogota')::date)
                )
              )
            ORDER BY incidencia DESC, "ultimaDeteccion" DESC NULLS LAST
            LIMIT 10
          `,
          [dias],
        ),
        this.dataSource.query(
          `
            SELECT
              h.id_actividad_historial AS id,
              a.titulo,
              a.tipo_actividad AS modulo,
              COALESCE(u.nombre, 'Sistema') AS responsable,
              to_char(
                (h.fecha_registro AT TIME ZONE 'UTC') AT TIME ZONE 'UTC',
                'YYYY-MM-DD"T"HH24:MI:SS"Z"'
              ) AS fecha,
              COALESCE(h.estado_nuevo, a.estado) AS estado
            FROM actividad_historial h
            JOIN actividades a ON a.id_actividad = h.id_actividad
            LEFT JOIN usuarios u ON u.id = h.id_usuario AND u.deleted_at IS NULL
            WHERE (h.fecha_registro AT TIME ZONE 'UTC' AT TIME ZONE 'America/Bogota')::date >= ((CURRENT_TIMESTAMP AT TIME ZONE 'America/Bogota')::date - $1::int)
              AND (h.fecha_registro AT TIME ZONE 'UTC' AT TIME ZONE 'America/Bogota')::date <= ((CURRENT_TIMESTAMP AT TIME ZONE 'America/Bogota')::date)
            ORDER BY h.fecha_registro DESC
            LIMIT 10
          `,
          [dias],
        ),
        this.dataSource.query(
          `
            SELECT id_actividad AS id, titulo, tipo_actividad AS etiqueta, estado
            FROM actividades
            WHERE fecha_programada = ((CURRENT_TIMESTAMP AT TIME ZONE 'America/Bogota')::date)
            ORDER BY CASE estado WHEN 'completada' THEN 1 ELSE 0 END, id_actividad ASC
          `,
          [],
        ),
        this.dataSource.query(
          `
            SELECT id_actividad AS id, titulo, fecha_programada::text AS fecha_programada, estado
            FROM actividades
            WHERE LOWER(tipo_actividad) = 'riego'
              AND fecha_programada IS NOT NULL
              AND fecha_programada >= ((CURRENT_TIMESTAMP AT TIME ZONE 'America/Bogota')::date)
              AND LOWER(TRIM(estado)) NOT IN ('cancelada', 'completada')
            ORDER BY fecha_programada ASC, id_actividad ASC
            LIMIT 1
          `,
          [],
        ),
      ]);

    const areaPorCultivo = (areaFilas as Array<{ nombre: string; hectareas: unknown }>).map((fila) => ({
      nombre: fila.nombre,
      hectareas: aNumero(fila.hectareas),
    }));
    const areaSembradaHa = areaPorCultivo.reduce((total, fila) => total + fila.hectareas, 0);

    const alertas = (
      alertasFilas as Array<{
        id: number;
        nombre: string;
        tipo: string;
        severidad: string;
        incidencia: unknown;
        cultivo: string | null;
        ultima_deteccion: string | null;
      }>
    ).map((fila) => ({
      id: fila.id,
      nombre: fila.nombre,
      tipo: primeraMayuscula(fila.tipo),
      severidad: primeraMayuscula(fila.severidad),
      incidencia: aNumero(fila.incidencia),
      cultivo: fila.cultivo,
      ultimaDeteccion: fila.ultima_deteccion,
    }));

    const actividadReciente = (
      actividadFilas as Array<{
        id: number;
        titulo: string;
        modulo: string;
        responsable: string;
        fecha: string;
        estado: string;
      }>
    ).map((fila) => ({
      id: fila.id,
      titulo: fila.titulo,
      modulo: fila.modulo,
      responsable: fila.responsable,
      fecha: fila.fecha,
      estado: fila.estado,
    }));

    // El historial no siempre se escribe al crear/actualizar una actividad:
    // si no hay filas en el periodo, la actividad reciente sale de las propias
    // actividades actualizadas en el periodo.
    let actividadFinal = actividadReciente;
    if (actividadFinal.length === 0) {
      const respaldo = await this.dataSource.query(
        `
          SELECT
            id_actividad AS id,
            titulo,
            tipo_actividad AS modulo,
            COALESCE((SELECT u.nombre FROM actividades_responsables r JOIN usuarios u ON u.id = r.id_usuario WHERE r.id_actividad = actividades.id_actividad LIMIT 1), 'Sin responsable') AS responsable,
            to_char(
              (fecha_actualizacion AT TIME ZONE 'UTC') AT TIME ZONE 'UTC',
              'YYYY-MM-DD"T"HH24:MI:SS"Z"'
            ) AS fecha,
            estado
          FROM actividades
          WHERE (fecha_actualizacion AT TIME ZONE 'UTC' AT TIME ZONE 'America/Bogota')::date >= ((CURRENT_TIMESTAMP AT TIME ZONE 'America/Bogota')::date - $1::int)
            AND (fecha_actualizacion AT TIME ZONE 'America/Bogota')::date <= ((CURRENT_TIMESTAMP AT TIME ZONE 'America/Bogota')::date)
          ORDER BY fecha_actualizacion DESC
          LIMIT 10
        `,
        [dias],
      );
      actividadFinal = (
        respaldo as Array<{
          id: number;
          titulo: string;
          modulo: string;
          responsable: string;
          fecha: string;
          estado: string;
        }>
      ).map((fila) => ({
        id: fila.id,
        titulo: fila.titulo,
        modulo: fila.modulo,
        responsable: fila.responsable,
        fecha: fila.fecha,
        estado: fila.estado,
      }));
    }

    const tareasHoy = (
      tareasFilas as Array<{ id: number; titulo: string; etiqueta: string; estado: string }>
    ).map((fila) => ({
      id: fila.id,
      titulo: fila.titulo,
      etiqueta: fila.etiqueta,
      estado: fila.estado,
      hecha: fila.estado.toLowerCase() === 'completada',
    }));

    const riego = (
      riegoFilas as Array<{ id: number; titulo: string; fecha_programada: string | null; estado: string }>
    )[0];

    const lotesFila = (
      lotesFilas as Array<{ total: number; activos: number }>
    )[0] ?? { total: 0, activos: 0 };

    const cultivosActivosFila = (
      cultivosActivosFilas as Array<{ total: number }>
    )[0] ?? { total: 0 };

    return {
      periodo,
      areaSembradaHa,
      cultivosActivos: cultivosActivosFila.total,
      areaPorCultivo,
      lotesActivos: lotesFila.activos,
      lotesTotal: lotesFila.total,
      insumosAgotados: (insumosFilas as unknown[]).length,
      insumosAgotadosDetalle: (
        insumosFilas as Array<{ id: number; nombre: string; stock: unknown; unidad: string }>
      ).map((fila) => ({
        id: fila.id,
        nombre: fila.nombre,
        stock: aNumero(fila.stock),
        unidad: fila.unidad,
      })),
      alertas,
      totalAlertas: alertas.length,
      alertasSeveridadAlta: alertas.filter((alerta) => alerta.severidad === 'Alta').length,
      actividadReciente: actividadFinal,
      tareasHoy,
      riegoProximo: riego
        ? {
            id: riego.id,
            titulo: riego.titulo,
            fechaProgramada: riego.fecha_programada,
            estado: riego.estado,
          }
        : null,
    };
  }
}
