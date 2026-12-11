import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import type { FindOptionsWhere } from 'typeorm';

import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import {
  Perrito,
  type EstadoPerrito,
  type SexoPerrito,
} from '../../domain/entities/perrito.entity';
import type {
  FiltrosPerritos,
  PerritoRepositoryPort,
} from '../../domain/ports/perrito.repository.port';
import { PerritoOrmEntity } from './perrito.orm-entity';

/** Fila de la base → entidad del dominio. */
export const perritoADominio = (fila: PerritoOrmEntity): Perrito =>
  new Perrito({
    id: fila.id,
    nombre: fila.nombre,
    raza: fila.raza,
    sexo: fila.sexo as SexoPerrito,
    fechaNacimiento: fila.fechaNacimiento,
    color: fila.color,
    pesoKg: fila.pesoKg === null ? null : Number(fila.pesoKg),
    vacunado: fila.vacunado,
    desparasitado: fila.desparasitado,
    microchip: fila.microchip,
    precio: Number(fila.precio),
    estado: fila.estado as EstadoPerrito,
    descripcion: fila.descripcion,
    creadoEn: fila.createdAt,
    actualizadoEn: fila.updatedAt,
  });

/** Entidad (o cambios parciales) → columnas; omite los campos no enviados. */
const aFila = (perrito: Partial<Perrito>): Partial<PerritoOrmEntity> => {
  const fila: Partial<PerritoOrmEntity> = {
    nombre: perrito.nombre,
    raza: perrito.raza,
    sexo: perrito.sexo,
    fechaNacimiento: perrito.fechaNacimiento,
    color: perrito.color,
    pesoKg:
      perrito.pesoKg === undefined
        ? undefined
        : perrito.pesoKg === null
          ? null
          : String(perrito.pesoKg),
    vacunado: perrito.vacunado,
    desparasitado: perrito.desparasitado,
    microchip: perrito.microchip,
    precio: perrito.precio === undefined ? undefined : String(perrito.precio),
    estado: perrito.estado,
    descripcion: perrito.descripcion,
  };
  for (const clave of Object.keys(fila) as (keyof PerritoOrmEntity)[]) {
    if (fila[clave] === undefined) delete fila[clave];
  }
  return fila;
};

@Injectable()
export class PerritoTypeOrmRepository implements PerritoRepositoryPort {
  constructor(
    @InjectRepository(PerritoOrmEntity)
    private readonly repository: Repository<PerritoOrmEntity>,
  ) {}

  async crear(perrito: Perrito): Promise<Perrito> {
    const fila = await this.repository.save(
      this.repository.create({
        ...aFila(perrito),
        estado: perrito.estado ?? 'Disponible',
      }),
    );
    return (await this.obtenerPorId(fila.id))!;
  }

  async listar(filtros: FiltrosPerritos): Promise<Perrito[]> {
    const where: FindOptionsWhere<PerritoOrmEntity> = {};
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.sexo) where.sexo = filtros.sexo;
    if (filtros.raza) {
      // Se escapan los comodines de LIKE para buscar el texto tal cual.
      where.raza = ILike(`%${filtros.raza.replace(/[\\%_]/g, '\\$&')}%`);
    }
    const filas = await this.repository.find({ where, order: { id: 'ASC' } });
    return filas.map(perritoADominio);
  }

  async obtenerPorId(id: number): Promise<Perrito | null> {
    const fila = await this.repository.findOne({ where: { id } });
    return fila ? perritoADominio(fila) : null;
  }

  async actualizar(id: number, cambios: Partial<Perrito>): Promise<Perrito> {
    const fila = aFila(cambios);
    if (Object.keys(fila).length > 0) {
      const resultado = await this.repository.update(id, fila);
      if (!resultado.affected) throw new NoEncontradoError('Perrito', id);
    }
    const actualizado = await this.obtenerPorId(id);
    if (!actualizado) throw new NoEncontradoError('Perrito', id);
    return actualizado;
  }

  async eliminar(id: number): Promise<void> {
    await this.repository.softDelete(id);
  }
}
