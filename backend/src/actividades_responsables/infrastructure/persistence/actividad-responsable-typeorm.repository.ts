import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActividadOrmEntity } from '../../../actividades/infrastructure/persistence/actividad.orm-entity';
import { UsuarioOrmEntity } from '../../../usuarios/infrastructure/persistence/usuario.orm-entity';
import { ActividadResponsableDomain, ActividadResponsableProps } from '../../domain/entities/actividad-responsable.entity';
import type {
  ActividadResponsableRepositoryPort,
  ActividadResponsableUpdate,
} from '../../domain/ports/actividad-responsable.repository.port';
import { ActividadResponsableOrmEntity } from './actividad-responsable.orm-entity';

@Injectable()
export class TypeOrmActividadResponsableRepository implements ActividadResponsableRepositoryPort {
  constructor(
    @InjectRepository(ActividadResponsableOrmEntity)
    private readonly repository: Repository<ActividadResponsableOrmEntity>,
  ) {}

  async create(responsable: ActividadResponsableDomain): Promise<ActividadResponsableDomain> {
    const props = responsable.toPrimitives();
    await this.validarRelaciones(props.id_actividad, props.id_usuario);
    const entity = this.repository.create(this.toPersistence(props));
    const saved = await this.repository.save(entity);
    return this.toDomain(saved);
  }

  async findAll(): Promise<ActividadResponsableDomain[]> {
    const entities = await this.repository.find({ relations: { actividad: true } });
    return entities.map((e) => this.toDomain(e));
  }

  async findById(id: number): Promise<ActividadResponsableDomain | null> {
    const entity = await this.repository.findOne({
      where: { id_actividad_responsable: id },
      relations: { actividad: true },
    });
    return entity ? this.toDomain(entity) : null;
  }

  async update(id: number, data: ActividadResponsableUpdate): Promise<ActividadResponsableDomain | null> {
    const existing = await this.repository.findOneBy({ id_actividad_responsable: id });
    if (!existing) return null;
    await this.validarRelaciones(data.id_actividad, data.id_usuario);
    await this.repository.update({ id_actividad_responsable: id }, data);
    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.repository.delete({ id_actividad_responsable: id });
    return Boolean(result.affected);
  }

  /**
   * Valida que la actividad y el usuario referenciados existan antes de
   * insertar/actualizar, para no depender de las violaciones de FK (500).
   * Los usuarios con deleted_at no cuentan como existentes.
   */
  private async validarRelaciones(
    idActividad?: number,
    idUsuario?: number,
  ): Promise<void> {
    if (idActividad !== undefined) {
      const actividad = await this.repository.manager.findOne(ActividadOrmEntity, {
        where: { id_actividad: idActividad },
        select: { id_actividad: true },
      });
      if (!actividad) {
        throw new BadRequestException(`La actividad ${idActividad} no existe.`);
      }
    }

    if (idUsuario !== undefined) {
      const usuario = await this.repository.manager.findOne(UsuarioOrmEntity, {
        where: { id: idUsuario },
        select: { id: true },
      });
      if (!usuario) {
        throw new BadRequestException(`El usuario ${idUsuario} no existe.`);
      }
    }
  }

  private toPersistence(props: ActividadResponsableProps): Partial<ActividadResponsableOrmEntity> {
    return {
      id_actividad: props.id_actividad,
      id_usuario: props.id_usuario,
      rol: props.rol,
      estado_asignacion: props.estado_asignacion,
    };
  }

  private toDomain(entity: ActividadResponsableOrmEntity): ActividadResponsableDomain {
    return ActividadResponsableDomain.fromPersistence({
      id_actividad_responsable: entity.id_actividad_responsable,
      id_actividad: entity.id_actividad,
      id_usuario: entity.id_usuario,
      rol: entity.rol,
      estado_asignacion: entity.estado_asignacion,
    });
  }
}
