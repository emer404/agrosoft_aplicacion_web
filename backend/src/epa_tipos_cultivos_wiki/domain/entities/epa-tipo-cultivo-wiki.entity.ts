import { ReglaNegocioError } from '../../../shared/domain/errors/domain.error';

/** Datos de epa_tipos_cultivos_wiki tal como los maneja el dominio. */
export interface EpaTipoCultivoWikiProps {
  epaId: number;
  tipoCultivoWikiId: number;
}

/**
 * Entidad de dominio EpaTipoCultivoWiki (tabla epa_tipos_cultivos_wiki).
 * Valida las reglas de negocio antes de que el dato llegue a la base.
 */
export class EpaTipoCultivoWiki {
  private constructor(private readonly props: EpaTipoCultivoWikiProps) {}

  /** Crea una entidad nueva validando sus reglas. */
  static crear(datos: EpaTipoCultivoWikiProps): EpaTipoCultivoWiki {
    const p = { ...datos } as EpaTipoCultivoWikiProps;
    EpaTipoCultivoWiki.normalizar(p);
    EpaTipoCultivoWiki.validar(p);
    return new EpaTipoCultivoWiki(p);
  }

  /** Reconstruye la entidad desde la base (sin volver a validar). */
  static reconstruir(props: EpaTipoCultivoWikiProps): EpaTipoCultivoWiki {
    return new EpaTipoCultivoWiki(props);
  }

  /** Devuelve una copia con los cambios aplicados y validados. */
  actualizar(cambios: Partial<EpaTipoCultivoWikiProps>): EpaTipoCultivoWiki {
    const p = { ...this.props, ...cambios } as EpaTipoCultivoWikiProps;
    EpaTipoCultivoWiki.normalizar(p);
    EpaTipoCultivoWiki.validar(p);
    return new EpaTipoCultivoWiki(p);
  }

  private static normalizar(p: EpaTipoCultivoWikiProps): void {
    void p;

  }

  private static validar(p: EpaTipoCultivoWikiProps): void {
    if (p.epaId === undefined || p.epaId === null) {
      throw new ReglaNegocioError('El campo epaId es obligatorio');
    }
    if (p.tipoCultivoWikiId === undefined || p.tipoCultivoWikiId === null) {
      throw new ReglaNegocioError('El campo tipoCultivoWikiId es obligatorio');
    }

  }

  get datos(): Readonly<EpaTipoCultivoWikiProps> {
    return this.props;
  }

  /** Lo que se envía al cliente (sin campos secretos). */
  toJSON(): Partial<EpaTipoCultivoWikiProps> {
    const copia = { ...this.props };

    return copia;
  }
}
