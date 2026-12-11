import { Entity, Column, PrimaryColumn } from 'typeorm';

/** Mapeo TypeORM de la tabla epa_tipos_cultivos_wiki (adaptador de persistencia). */
@Entity('epa_tipos_cultivos_wiki')
export class EpaTipoCultivoWikiOrmEntity {
  @PrimaryColumn({ name: 'epaId', type: 'integer' })
  epaId: number;

  @PrimaryColumn({ name: 'tipoCultivoWikiId', type: 'integer' })
  tipoCultivoWikiId: number;
}
