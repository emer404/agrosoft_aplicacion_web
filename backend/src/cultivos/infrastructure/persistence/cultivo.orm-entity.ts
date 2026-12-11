import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

import { SubloteOrmEntity } from '../../../sublotes/infrastructure/persistence/sublote.orm-entity';

@Entity('cultivos')
export class CultivoOrmEntity {
  @PrimaryGeneratedColumn() id: number;

  @Column() nombreCultivo: string;

  @Column() tipoCultivo: string;

  @Column({ type: 'varchar', nullable: true }) variedad: string | null;

  @Column({ name: 'lote_id' }) loteId: number;

  @ManyToOne(() => SubloteOrmEntity, (sublote) => sublote.cultivos, {
    nullable: true,
  })
  @JoinColumn({ name: 'sublote_id' })
  sublote: SubloteOrmEntity | null;

  /** FK cruda: se conserva aunque el sublote haya sido eliminado. */
  @RelationId((cultivo: CultivoOrmEntity) => cultivo.sublote)
  subloteId: number | null;

  @Column('double precision', { nullable: true }) areaSembrada: number | null;

  @Column({ type: 'date', nullable: true }) fechaSiembra: string | null;

  /** Fecha estimada de cosecha. */
  @Column({ type: 'date', nullable: true }) fechaFinalizacion: string | null;

  @Column('double precision', { nullable: true })
  cantidadSembrada: number | null;

  @Column({ type: 'varchar', nullable: true }) responsable: string | null;

  @Column({ default: 'Sembrado' }) estado: string;

  /** Observaciones. */
  @Column({ type: 'varchar', nullable: true }) descripcion: string | null;

  @Column({ name: 'img_cultivo', type: 'varchar', nullable: true })
  imgCultivo: string | null;

  @Column('double precision', { nullable: true, default: 0 })
  costoTotal: number | null;

  @CreateDateColumn({ name: 'created_at' }) created_at: Date;

  @UpdateDateColumn() updated_at: Date;

  @DeleteDateColumn() deleted_at: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fechaCreacion: Date;
}
