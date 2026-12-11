import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { SubloteOrmEntity } from '../../../sublotes/infrastructure/persistence/sublote.orm-entity';

@Entity('lotes')
export class LoteOrmEntity {
  @PrimaryGeneratedColumn() id: number;

  @Column() nombre: string;

  @Column({ type: 'varchar', nullable: true }) ubicacion: string | null;

  @Column('double precision', { default: 0 }) areaHa: number;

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

  @OneToMany(() => SubloteOrmEntity, (sublote) => sublote.lote)
  sublotes: SubloteOrmEntity[];
}
