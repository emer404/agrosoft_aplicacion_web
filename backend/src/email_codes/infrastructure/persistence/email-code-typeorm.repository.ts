import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmailCode } from '../../domain/entities/email_code.entity';
import { TipoEmailCode } from '../../domain/entities/email_code.entity';
import { type EmailCodeRepository } from '../../domain/ports/email-code-repository.port';
import { EmailCodeOrmEntity } from './email-code.orm-entity';

@Injectable()
export class EmailCodeTypeOrmRepository implements EmailCodeRepository {
  constructor(
    @InjectRepository(EmailCodeOrmEntity)
    private readonly repository: Repository<EmailCodeOrmEntity>,
  ) {}

  async save(emailCode: EmailCode): Promise<EmailCode> {
    const ormEntity = this.repository.create({
      ...(emailCode.id != null && { id: emailCode.id }),
      usuarioId: emailCode.usuarioId,
      correo: emailCode.correo,
      codigo: emailCode.codigo,
      tipo: emailCode.tipo,
      expiresAt: emailCode.expiresAt,
      usedAt: emailCode.usedAt,
      intentosFallidos: emailCode.intentosFallidos,
    });

    const savedEntity = await this.repository.save(ormEntity);

    return this.toDomain(savedEntity);
  }

  async findById(id: number): Promise<EmailCode | null> {
    const entity = await this.repository.findOneBy({ id });

    return entity ? this.toDomain(entity) : null;
  }

  async findByCodigo(codigo: string): Promise<EmailCode | null> {
    const entity = await this.repository.findOne({
      where: { codigo },
      order: { createdAt: 'DESC' },
    });

    return entity ? this.toDomain(entity) : null;
  }

  async findByUsuarioIdAndTipo(
    usuarioId: number,
    tipo: TipoEmailCode,
    correo?: string,
  ): Promise<EmailCode | null> {
    const entity = await this.repository.findOne({
      where: {
        usuarioId,
        tipo,
        ...(correo ? { correo: correo.trim().toLowerCase() } : {}),
      },
      order: { createdAt: 'DESC' },
    });

    return entity ? this.toDomain(entity) : null;
  }

  private toDomain(entity: EmailCodeOrmEntity): EmailCode {
    return new EmailCode(
      entity.id,
      entity.usuarioId,
      entity.correo,
      entity.codigo,
      entity.tipo as EmailCode['tipo'],
      entity.expiresAt,
      entity.usedAt,
      entity.createdAt,
      entity.updatedAt,
      entity.deletedAt,
      entity.intentosFallidos ?? 0,
    );
  }
}
