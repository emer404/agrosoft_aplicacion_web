import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { FindOptionsWhere } from 'typeorm';

import {
  ConflictoError,
  NoEncontradoError,
} from '../../../shared/domain/errors/domain.error';
import type { Perrito } from '../../domain/entities/perrito.entity';
import {
  VentaPerrito,
  type EstadoVentaPerrito,
  type MetodoPagoPerrito,
} from '../../domain/entities/venta-perrito.entity';
import type {
  FiltrosVentasPerritos,
  VentaPerritoRepositoryPort,
} from '../../domain/ports/venta-perrito.repository.port';
import { perritoADominio } from './perrito-typeorm.repository';
import { PerritoOrmEntity } from './perrito.orm-entity';
import { VentaPerritoOrmEntity } from './venta-perrito.orm-entity';

/** Violación de índice único en PostgreSQL. */
const esDuplicado = (error: unknown) =>
  (error as { driverError?: { code?: string } })?.driverError?.code === '23505';

const ventaADominio = (fila: VentaPerritoOrmEntity): VentaPerrito =>
  new VentaPerrito({
    id: fila.id,
    perritoId: fila.perritoId,
    perrito: fila.perrito
      ? {
          id: fila.perrito.id,
          nombre: fila.perrito.nombre,
          raza: fila.perrito.raza,
        }
      : null,
    comprador: {
      nombre: fila.compradorNombre,
      documento: fila.compradorDocumento,
      telefono: fila.compradorTelefono,
      correo: fila.compradorCorreo,
    },
    precioVenta: Number(fila.precioVenta),
    metodoPago: fila.metodoPago as MetodoPagoPerrito,
    observaciones: fila.observaciones,
    fechaVenta: fila.fechaVenta,
    usuarioId: fila.usuarioId,
    estado: fila.estado as EstadoVentaPerrito,
    motivoAnulacion: fila.motivoAnulacion,
    anuladaPorUsuarioId: fila.anuladaPorUsuarioId,
    fechaAnulacion: fila.fechaAnulacion,
  });

@Injectable()
export class VentaPerritoTypeOrmRepository implements VentaPerritoRepositoryPort {
  constructor(
    @InjectRepository(VentaPerritoOrmEntity)
    private readonly repository: Repository<VentaPerritoOrmEntity>,
  ) {}

  async registrarVenta(
    perritoId: number,
    construir: (perrito: Perrito) => VentaPerrito,
  ): Promise<VentaPerrito> {
    let ventaId: number;
    try {
      ventaId = await this.repository.manager.transaction(async (em) => {
        // FOR UPDATE: dos ventas simultáneas del mismo perrito se esperan
        // entre sí y la segunda ya lo ve "Vendido".
        const filaPerrito = await em.findOne(PerritoOrmEntity, {
          where: { id: perritoId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!filaPerrito) throw new NoEncontradoError('Perrito', perritoId);

        const venta = construir(perritoADominio(filaPerrito));

        const guardada = await em.save(
          em.create(VentaPerritoOrmEntity, {
            perritoId,
            compradorNombre: venta.comprador.nombre,
            compradorDocumento: venta.comprador.documento,
            compradorTelefono: venta.comprador.telefono ?? null,
            compradorCorreo: venta.comprador.correo ?? null,
            precioVenta: String(venta.precioVenta),
            metodoPago: venta.metodoPago,
            observaciones: venta.observaciones ?? null,
            usuarioId: venta.usuarioId,
            estado: 'Completada',
          }),
        );
        await em.update(PerritoOrmEntity, perritoId, { estado: 'Vendido' });
        return guardada.id;
      });
    } catch (error) {
      // Respaldo del índice ux_ventas_perritos_vigente.
      if (esDuplicado(error)) {
        throw new ConflictoError(`El perrito ${perritoId} ya fue vendido`);
      }
      throw error;
    }
    return (await this.obtenerPorId(ventaId))!;
  }

  async anularVenta(
    ventaId: number,
    aplicar: (venta: VentaPerrito) => void,
  ): Promise<VentaPerrito> {
    await this.repository.manager.transaction(async (em) => {
      const fila = await em.findOne(VentaPerritoOrmEntity, {
        where: { id: ventaId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!fila) throw new NoEncontradoError('Venta de perrito', ventaId);

      const venta = ventaADominio(fila);
      aplicar(venta);

      await em.update(VentaPerritoOrmEntity, ventaId, {
        estado: venta.estado,
        motivoAnulacion: venta.motivoAnulacion ?? null,
        anuladaPorUsuarioId: venta.anuladaPorUsuarioId ?? null,
        fechaAnulacion: venta.fechaAnulacion ?? null,
      });
      // El perrito vuelve a estar a la venta. (Un perrito vendido no se puede
      // eliminar, así que aquí siempre existe.)
      await em.update(PerritoOrmEntity, fila.perritoId, {
        estado: 'Disponible',
      });
    });
    return (await this.obtenerPorId(ventaId))!;
  }

  async listar(filtros: FiltrosVentasPerritos): Promise<VentaPerrito[]> {
    const where: FindOptionsWhere<VentaPerritoOrmEntity> = {};
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.perritoId) where.perritoId = filtros.perritoId;
    const filas = await this.repository.find({
      where,
      relations: { perrito: true },
      withDeleted: true,
      order: { fechaVenta: 'DESC', id: 'DESC' },
    });
    return filas.map(ventaADominio);
  }

  async obtenerPorId(id: number): Promise<VentaPerrito | null> {
    const fila = await this.repository.findOne({
      where: { id },
      relations: { perrito: true },
      withDeleted: true,
    });
    return fila ? ventaADominio(fila) : null;
  }
}
