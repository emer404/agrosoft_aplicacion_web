import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActividadDomain, ActividadProps } from '../../domain/entities/actividad.entity';
import type {
  ActividadRepositoryPort,
  ActividadUpdate,
} from '../../domain/ports/actividad.repository.port';
import { ActividadOrmEntity } from './actividad.orm-entity';

@Injectable()
export class TypeOrmActividadRepository implements ActividadRepositoryPort {
  constructor(
    @InjectRepository(ActividadOrmEntity)
    private readonly actividadesRepository: Repository<ActividadOrmEntity>,
  ) {}

  async create(actividad: ActividadDomain): Promise<ActividadDomain> {
    const props = actividad.toPrimitives();
    this.validarRangoFechas(props.fecha_inicio, props.fecha_fin);
    const persistence = this.actividadesRepository.create(this.toPersistence(props));
    const saved = await this.actividadesRepository.save(persistence);
    const withRelations = await this.findById(saved.id_actividad);
    return withRelations ?? this.toDomain(saved);
  }

  async findAll(): Promise<ActividadDomain[]> {
    const actividades = await this.actividadesRepository.find({
      relations: {
        responsables: true,
        evidencias: true,
        servicios: true,
        herramientas: true,
        historial: true,
      },
    });
    return actividades.map((actividad) => this.toDomain(actividad));
  }

  async findById(id: number): Promise<ActividadDomain | null> {
    const actividad = await this.actividadesRepository.findOne({
      where: { id_actividad: id },
      relations: {
        responsables: true,
        evidencias: true,
        servicios: true,
        herramientas: true,
        historial: true,
      },
    });

    return actividad ? this.toDomain(actividad) : null;
  }

  async update(id: number, actividad: ActividadUpdate): Promise<ActividadDomain | null> {
    const existing = await this.actividadesRepository.findOneBy({ id_actividad: id });

    if (!existing) {
      return null;
    }

    this.validarRangoFechas(
      actividad.fecha_inicio ?? existing.fecha_inicio,
      actividad.fecha_fin ?? existing.fecha_fin,
    );

    await this.actividadesRepository.update({ id_actividad: id }, actividad);
    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.actividadesRepository.delete({ id_actividad: id });
    return Boolean(result.affected);
  }

  private validarRangoFechas(
    fechaInicio?: string | null,
    fechaFin?: string | null,
  ): void {
    if (!fechaInicio || !fechaFin) {
      return;
    }

    if (new Date(fechaFin).getTime() < new Date(fechaInicio).getTime()) {
      throw new BadRequestException(
        `La fecha de fin (${fechaFin}) no puede ser anterior a la fecha de inicio (${fechaInicio}).`,
      );
    }
  }

  private toPersistence(actividad: ActividadProps): Partial<ActividadOrmEntity> {
    return {
      id_actividad: actividad.id_actividad,
      titulo: actividad.titulo,
      descripcion: actividad.descripcion,
      tipo_actividad: actividad.tipo_actividad,
      estado: actividad.estado,
      prioridad: actividad.prioridad,
      fecha_programada: actividad.fecha_programada,
      fecha_inicio: actividad.fecha_inicio,
      fecha_fin: actividad.fecha_fin,
      id_cultivo_real: actividad.id_cultivo_real,
    };
  }

  private toDomain(actividad: ActividadOrmEntity): ActividadDomain {
    const data: ActividadProps = {
      id_actividad: actividad.id_actividad,
      titulo: actividad.titulo,
      descripcion: actividad.descripcion,
      tipo_actividad: actividad.tipo_actividad,
      estado: actividad.estado,
      prioridad: actividad.prioridad,
      fecha_programada: actividad.fecha_programada,
      fecha_inicio: actividad.fecha_inicio,
      fecha_fin: actividad.fecha_fin,
      id_cultivo_real: actividad.id_cultivo_real,
      fecha_creacion: actividad.fecha_creacion,
      fecha_actualizacion: actividad.fecha_actualizacion,
      responsables: actividad.responsables,
      evidencias: actividad.evidencias,
      servicios: actividad.servicios,
      herramientas: actividad.herramientas,
      historial: actividad.historial,
    };

    return ActividadDomain.fromPersistence(data);
  }
}
