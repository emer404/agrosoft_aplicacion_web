import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { MovimientoInsumo } from '../../domain/entities/movimiento-insumo.entity';
import type { MovimientoInsumoRepository } from '../../domain/ports/movimiento-insumo-repository.port';
import { MOVIMIENTO_INSUMO_REPOSITORY } from '../../domain/ports/movimiento-insumo-repository.port';
import type { InsumoRepository } from '../../../insumos/domain/ports/insumo-repository.port';
import { INSUMO_REPOSITORY } from '../../../insumos/domain/ports/insumo-repository.port';
import {
  TRANSACTION_MANAGER,
  type TransactionManagerPort,
} from '../../../shared/ports/transaction-manager.port';
import type { CreateMovimientoInsumoDto } from '../../infrastructure/http/controllers/dto/create-movimiento-insumo.dto';

/** Redondeo para evitar artefactos de punto flotante en stock y dinero. */
const redondear = (valor: number, decimales: number): number => {
  const factor = 10 ** decimales;
  return Math.round(valor * factor) / factor;
};

@Injectable()
export class CreateMovimientoInsumoUseCase {
  constructor(
    @Inject(MOVIMIENTO_INSUMO_REPOSITORY)
    private readonly movimientoInsumoRepository: MovimientoInsumoRepository,
    @Inject(INSUMO_REPOSITORY)
    private readonly insumoRepository: InsumoRepository,
    @Inject(TRANSACTION_MANAGER)
    private readonly tx: TransactionManagerPort,
  ) {}

  /**
   * Registra una entrada o salida de inventario en una sola transacción:
   * bloquea el insumo, valida el stock (solo en salidas), actualiza el stock
   * y guarda el movimiento con el usuario autenticado.
   */
  async execute(
    data: CreateMovimientoInsumoDto,
    usuarioId: number,
  ): Promise<MovimientoInsumo> {
    const cantidad = redondear(Math.abs(Number(data.cantidadUso)), 4);
    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      throw new BadRequestException(
        'La cantidad del movimiento debe ser mayor que cero',
      );
    }

    const esEntrada = data.tipo === 'entrada';

    return this.tx.ejecutarEnTransaccion(async (manager) => {
      const insumo = await this.insumoRepository.findByIdParaActualizar(
        data.insumoId,
        manager,
      );

      if (!insumo) {
        throw new NotFoundException(
          `Insumo ${data.insumoId} no encontrado`,
        );
      }

      if (!esEntrada && insumo.stockUso < cantidad) {
        throw new BadRequestException(
          `Stock insuficiente de ${insumo.nombre}: disponible ${insumo.stockUso} ${insumo.unidadUso}, solicitado ${cantidad} ${insumo.unidadUso}`,
        );
      }

      const costoUnitario = Number.isFinite(insumo.costoUnitario)
        ? insumo.costoUnitario
        : 0;

      const stockResultante = redondear(
        insumo.stockUso + (esEntrada ? cantidad : -cantidad),
        4,
      );
      const costoTotal = redondear(cantidad * costoUnitario, 2);
      const valorInventarioResultante = redondear(
        stockResultante * costoUnitario,
        2,
      );

      const movimiento = new MovimientoInsumo(
        null,
        insumo.id,
        data.tipo,
        cantidad,
        cantidad,
        costoUnitario,
        costoUnitario,
        costoTotal,
        valorInventarioResultante,
        data.descripcion?.trim() ||
          (esEntrada ? 'Entrada de inventario' : 'Salida de inventario'),
        data.actividadId ?? null,
        usuarioId,
        // El insumo no maneja stock por almacén: se usa su almacén asignado
        // como origen (salidas) o destino (entradas) del movimiento.
        esEntrada ? null : (data.almacenOrigenId ?? insumo.almacenId ?? null),
        esEntrada ? (data.almacenDestinoId ?? insumo.almacenId ?? null) : null,
      );

      await this.insumoRepository.actualizarStock(
        insumo.id,
        stockResultante,
        manager,
      );

      return this.movimientoInsumoRepository.save(movimiento, manager);
    });
  }
}
