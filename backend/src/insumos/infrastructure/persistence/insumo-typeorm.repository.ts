import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { InsumoRepository } from '../../domain/ports/insumo-repository.port';
import { Insumo } from '../../domain/entities/insumo.entity';
import { InsumoOrmEntity } from './insumo.orm-entity';

@Injectable()
export class InsumoTypeOrmRepository implements InsumoRepository {
  constructor(
    @InjectRepository(InsumoOrmEntity)
    private readonly repository: Repository<InsumoOrmEntity>,
  ) {}

  private repoDe(manager?: unknown): Repository<InsumoOrmEntity> {
    if (manager instanceof EntityManager) {
      return manager.getRepository(InsumoOrmEntity);
    }
    return this.repository;
  }

  private toDomain(entity: InsumoOrmEntity): Insumo {
    return Insumo.create({
      id: entity.id,
      nombre: entity.nombre,
      descripcion: entity.descripcion,
      stockUso: entity.stockUso,
      unidadUso: entity.unidadUso,
      costoUnitario: parseFloat(entity.costoUnitario),
      estado: entity.estado,
      categoriaId: entity.categoriaId,
      almacenId: entity.almacenId,
      proveedorId: entity.proveedorId,
    });
  }

  async save(insumo: Insumo): Promise<Insumo> {
    const ormEntity = this.repository.create({
      nombre: insumo.nombre,
      descripcion: insumo.descripcion,
      stockUso: insumo.stockUso,
      unidadUso: insumo.unidadUso,
      costoUnitario: insumo.costoUnitario.toString(),
      estado: insumo.estado,
      categoriaId: insumo.categoriaId,
      almacenId: insumo.almacenId,
      proveedorId: insumo.proveedorId,
    });

    const savedEntity = await this.repository.save(ormEntity);
    return this.toDomain(savedEntity);
  }

  async findAll(): Promise<Insumo[]> {
    const entities = await this.repository.find();
    return entities.map((entity) => this.toDomain(entity));
  }

  async findById(id: number): Promise<Insumo | null> {
    const entity = await this.repository.findOneBy({ id });
    return entity ? this.toDomain(entity) : null;
  }

  async findByIdParaActualizar(
    id: number,
    manager?: unknown,
  ): Promise<Insumo | null> {
    const entity = await this.repoDe(manager).findOne({
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    return entity ? this.toDomain(entity) : null;
  }

  async actualizarStock(
    id: number,
    stockUso: number,
    manager?: unknown,
  ): Promise<void> {
    await this.repoDe(manager).update(id, { stockUso });
  }

  async update(id: number, insumo: Partial<Insumo>): Promise<Insumo> {
    // Solo se escribe lo que el cliente envió. Antes se mandaban todas las
    // columnas, incluidas las ausentes, y una edición parcial podía borrar
    // costoUnitario, descripcion o estado.
    const cambios: Partial<InsumoOrmEntity> = {};

    if (insumo.nombre !== undefined) cambios.nombre = insumo.nombre;
    if (insumo.descripcion !== undefined) {
      cambios.descripcion = insumo.descripcion;
    }
    if (insumo.stockUso !== undefined) cambios.stockUso = insumo.stockUso;
    if (insumo.unidadUso !== undefined) cambios.unidadUso = insumo.unidadUso;
    if (insumo.costoUnitario !== undefined) {
      cambios.costoUnitario = insumo.costoUnitario.toString();
    }
    if (insumo.estado !== undefined) cambios.estado = insumo.estado;
    if (insumo.categoriaId !== undefined) {
      cambios.categoriaId = insumo.categoriaId;
    }
    if (insumo.almacenId !== undefined) cambios.almacenId = insumo.almacenId;
    if (insumo.proveedorId !== undefined) {
      cambios.proveedorId = insumo.proveedorId;
    }

    if (Object.keys(cambios).length > 0) {
      await this.repository.update(id, cambios);
    }

    const entity = await this.repository.findOneBy({ id });
    if (!entity) {
      throw new Error('Insumo no encontrado');
    }
    return this.toDomain(entity);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected ? result.affected > 0 : false;
  }
}
