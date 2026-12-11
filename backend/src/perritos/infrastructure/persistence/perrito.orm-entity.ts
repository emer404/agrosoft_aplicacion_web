import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** Tabla `perritos` (ver backend/db/migraciones/001_perritos.sql). */
@Entity('perritos')
export class PerritoOrmEntity {
  @PrimaryGeneratedColumn() id: number;

  @Column({ type: 'varchar', length: 80 }) nombre: string;

  @Column({ type: 'varchar', length: 80 }) raza: string;

  @Column({ type: 'varchar', length: 10 }) sexo: string;

  @Column({ name: 'fecha_nacimiento', type: 'date' }) fechaNacimiento: string;

  @Column({ type: 'varchar', length: 60, nullable: true }) color: string | null;

  @Column({
    name: 'peso_kg',
    type: 'numeric',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  pesoKg: string | null;

  @Column({ type: 'boolean', default: false }) vacunado: boolean;

  @Column({ type: 'boolean', default: false }) desparasitado: boolean;

  @Column({ type: 'varchar', length: 15, nullable: true }) microchip:
    string | null;

  @Column({ type: 'numeric', precision: 12, scale: 2 }) precio: string;

  @Column({ type: 'varchar', length: 20, default: 'Disponible' })
  estado: string;

  @Column({ type: 'text', nullable: true }) descripcion: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz' })
  deletedAt: Date | null;
}
