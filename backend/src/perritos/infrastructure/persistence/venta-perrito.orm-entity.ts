import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { PerritoOrmEntity } from './perrito.orm-entity';

/** Tabla `ventas_perritos` (ver backend/db/migraciones/001_perritos.sql). */
@Entity('ventas_perritos')
export class VentaPerritoOrmEntity {
  @PrimaryGeneratedColumn() id: number;

  @Column({ name: 'perrito_id' }) perritoId: number;

  // La FK la crea la migración SQL (synchronize está desactivado).
  @ManyToOne(() => PerritoOrmEntity, { createForeignKeyConstraints: false })
  @JoinColumn({ name: 'perrito_id' })
  perrito: PerritoOrmEntity;

  @Column({ name: 'comprador_nombre', type: 'varchar', length: 120 })
  compradorNombre: string;

  @Column({ name: 'comprador_documento', type: 'varchar', length: 30 })
  compradorDocumento: string;

  @Column({
    name: 'comprador_telefono',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  compradorTelefono: string | null;

  @Column({
    name: 'comprador_correo',
    type: 'varchar',
    length: 120,
    nullable: true,
  })
  compradorCorreo: string | null;

  @Column({ name: 'precio_venta', type: 'numeric', precision: 12, scale: 2 })
  precioVenta: string;

  @Column({ name: 'metodo_pago', type: 'varchar', length: 20 })
  metodoPago: string;

  @Column({ type: 'text', nullable: true }) observaciones: string | null;

  @Column({ name: 'fecha_venta', type: 'timestamptz', default: () => 'now()' })
  fechaVenta: Date;

  @Column({ name: 'usuario_id' }) usuarioId: number;

  @Column({ type: 'varchar', length: 20, default: 'Completada' })
  estado: string;

  @Column({ name: 'motivo_anulacion', type: 'text', nullable: true })
  motivoAnulacion: string | null;

  @Column({ name: 'anulada_por_usuario_id', type: 'int', nullable: true })
  anuladaPorUsuarioId: number | null;

  @Column({ name: 'fecha_anulacion', type: 'timestamptz', nullable: true })
  fechaAnulacion: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
