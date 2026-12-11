import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UsuarioOrmEntity } from '../../../usuarios/infrastructure/persistence/usuario.orm-entity';

@Entity('email_codes')
export class EmailCodeOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  usuarioId: number;

  // Sin lado inverso: el módulo usuarios (de esta rama) no expone emailCodes
  @ManyToOne(() => UsuarioOrmEntity)
  @JoinColumn({ name: 'usuarioId' })
  usuario: UsuarioOrmEntity;

  // Correo al que se envió el código: la verificación exige que coincida.
  // Nullable solo por compatibilidad con códigos anteriores a esta columna.
  @Column({ type: 'varchar', length: 255, nullable: true })
  correo: string | null;

  @Column({ name: 'code', type: 'varchar', length: 6 })
  codigo: string;

  // Ampliado de 10 a 20: 'VERIFICACION' y 'RECUPERACION' miden 12 caracteres
  @Column({ type: 'varchar', length: 20 })
  tipo: string;

  @Column({ type: 'timestamp' })
  expiresAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  usedAt: Date | null;

  // Intentos de verificación fallidos: al llegar al máximo el código queda inutilizable.
  @Column({ type: 'int', default: 0 })
  intentosFallidos: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;
}
