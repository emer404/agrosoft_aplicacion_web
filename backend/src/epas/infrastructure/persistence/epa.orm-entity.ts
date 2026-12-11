import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';
import { numericTransformer } from '../../../shared/infrastructure/persistence/transformers';

/** Mapeo TypeORM de la tabla epas (adaptador de persistencia). */
@Entity('epas')
export class EpaOrmEntity {
  @PrimaryGeneratedColumn('increment', { type: 'integer' })
  id: number;

  @Column({ name: 'nombre', type: 'varchar', length: 150 })
  nombre: string;

  @Column({ name: 'tipoEpa', type: 'varchar', length: 20 })
  tipoEpa: string;

  @Column({ name: 'nombreCientifico', type: 'varchar', length: 150, nullable: true })
  nombreCientifico: string | null;

  @Column({ name: 'agenteCausal', type: 'varchar', length: 150, nullable: true })
  agenteCausal: string | null;

  @Column({ name: 'severidad', type: 'varchar', length: 10 })
  severidad: string;

  @Column({ name: 'incidencia', type: 'numeric', precision: 5, scale: 2, transformer: numericTransformer })
  incidencia: number;

  @Column({ name: 'ultimaDeteccion', type: 'date', nullable: true })
  ultimaDeteccion: string | null;

  @Column({ name: 'cultivosAfectados', type: 'text', array: true, nullable: true })
  cultivosAfectados: string[] | null;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'sintomas', type: 'text', nullable: true })
  sintomas: string | null;

  @Column({ name: 'manejoYControl', type: 'text', nullable: true })
  manejoYControl: string | null;

  @Column({ name: 'mesesProbables', type: 'integer', array: true, nullable: true })
  mesesProbables: number[] | null;

  @Column({ name: 'temporadas', type: 'text', array: true, nullable: true })
  temporadas: string[] | null;

  @Column({ name: 'notasEstacionalidad', type: 'text', nullable: true })
  notasEstacionalidad: string | null;

  @Column({ name: 'fotosSintomas', type: 'text', array: true, nullable: true })
  fotosSintomas: string[] | null;

  @Column({ name: 'fotosGenerales', type: 'text', array: true, nullable: true })
  fotosGenerales: string[] | null;

  @Column({ name: 'tags', type: 'text', array: true, nullable: true })
  tags: string[] | null;

  @Column({ name: 'creadoPorUsuarioId', type: 'integer', nullable: true })
  creadoPorUsuarioId: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp' })
  deletedAt: Date | null;
}
