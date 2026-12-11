import { ReglaNegocioError } from '../../../shared/domain/errors/domain.error';

/** Datos de tipos_cultivos_wiki tal como los maneja el dominio. */
export interface TipoCultivoWikiProps {
  id: number | null;
  nombre: string;
  descripcion?: string | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

/**
 * Entidad de dominio TipoCultivoWiki (tabla tipos_cultivos_wiki).
 * Valida las reglas de negocio antes de que el dato llegue a la base.
 */
export class TipoCultivoWiki {
  private constructor(private readonly props: TipoCultivoWikiProps) {}

  /** Crea una entidad nueva validando sus reglas. */
  static crear(datos: Omit<TipoCultivoWikiProps, 'id'>): TipoCultivoWiki {
    const p = { id: null, ...datos } as TipoCultivoWikiProps;
    TipoCultivoWiki.normalizar(p);
    TipoCultivoWiki.validar(p);
    return new TipoCultivoWiki(p);
  }

  /** Reconstruye la entidad desde la base (sin volver a validar). */
  static reconstruir(props: TipoCultivoWikiProps): TipoCultivoWiki {
    return new TipoCultivoWiki(props);
  }

  /** Devuelve una copia con los cambios aplicados y validados. */
  actualizar(cambios: Partial<TipoCultivoWikiProps>): TipoCultivoWiki {
    const p = { ...this.props, ...cambios, id: this.props.id } as TipoCultivoWikiProps;
    TipoCultivoWiki.normalizar(p);
    TipoCultivoWiki.validar(p);
    return new TipoCultivoWiki(p);
  }

  private static normalizar(p: TipoCultivoWikiProps): void {
    if (typeof p.nombre === 'string') p.nombre = p.nombre.trim();
    if (typeof p.descripcion === 'string') p.descripcion = p.descripcion.trim();

  }

  private static validar(p: TipoCultivoWikiProps): void {
    if (typeof p.nombre !== 'string' || p.nombre.trim() === '') {
      throw new ReglaNegocioError('El campo nombre es obligatorio');
    }

  }

  get id(): number | null {
    return this.props.id;
  }

  get datos(): Readonly<TipoCultivoWikiProps> {
    return this.props;
  }

  /** Lo que se envía al cliente (sin campos secretos). */
  toJSON(): Partial<TipoCultivoWikiProps> {
    const copia = { ...this.props };

    return copia;
  }
}
