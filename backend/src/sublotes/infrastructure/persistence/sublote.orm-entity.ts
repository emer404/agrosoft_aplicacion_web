import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { CultivoOrmEntity } from '../../../cultivos/infrastructure/persistence/cultivo.orm-entity';
import { LoteOrmEntity } from '../../../lotes/infrastructure/persistence/lote.orm-entity';

@Entity('sublotes')
export class SubloteOrmEntity {
  @PrimaryGeneratedColumn() id: number;

  @Column() nombre: string;

  @ManyToOne(() => LoteOrmEntity, (lote) => lote.sublotes)
  @JoinColumn({ name: 'lote_id' })
  lote: LoteOrmEntity;

  @OneToMany(() => CultivoOrmEntity, (cultivo) => cultivo.sublote)
  cultivos: CultivoOrmEntity[];

  @Column('double precision', { default: 0 }) areaHa: number;

  @Column({ type: 'date', nullable: true }) fechaSiembra: string | null;

  @Column({ type: 'varchar', nullable: true }) responsable: string | null;

  @Column({ default: 'Activo' }) estado: string;

  // ---- Datos geográficos (opcionales, para el mapa) ----
  @Column('double precision', { nullable: true }) areaM2: number | null;

  @Column({ type: 'varchar', nullable: true }) geom: string | null;

  @Column({ type: 'varchar', nullable: true }) centroide: string | null;

  @Column({ type: 'varchar', nullable: true }) descripcion: string | null;

  @CreateDateColumn() created_at: Date;

  @UpdateDateColumn() updated_at: Date;

  @DeleteDateColumn() deleted_at: Date;
}
