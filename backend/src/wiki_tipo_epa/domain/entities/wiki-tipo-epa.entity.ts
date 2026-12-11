import { ReglaNegocioError } from '../../../shared/domain/errors/domain.error';

/** Datos de wiki_tipo_epa tal como los maneja el dominio. */
export interface WikiTipoEpaProps {
  id: number | null;
  nombre: string;
  descripcion?: string | null;
  tipoEpaEnum: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

/**
 * Entidad de dominio WikiTipoEpa (tabla wiki_tipo_epa).
 * Valida las reglas de negocio antes de que el dato llegue a la base.
 */
export class WikiTipoEpa {
  private constructor(private readonly props: WikiTipoEpaProps) {}

  /** Crea una entidad nueva validando sus reglas. */
  static crear(datos: Omit<WikiTipoEpaProps, 'id'>): WikiTipoEpa {
    const p = { id: null, ...datos } as WikiTipoEpaProps;
    WikiTipoEpa.normalizar(p);
    WikiTipoEpa.validar(p);
    return new WikiTipoEpa(p);
  }

  /** Reconstruye la entidad desde la base (sin volver a validar). */
  static reconstruir(props: WikiTipoEpaProps): WikiTipoEpa {
    return new WikiTipoEpa(props);
  }

  /** Devuelve una copia con los cambios aplicados y validados. */
  actualizar(cambios: Partial<WikiTipoEpaProps>): WikiTipoEpa {
    const p = { ...this.props, ...cambios, id: this.props.id } as WikiTipoEpaProps;
    WikiTipoEpa.normalizar(p);
    WikiTipoEpa.validar(p);
    return new WikiTipoEpa(p);
  }

  private static normalizar(p: WikiTipoEpaProps): void {
    if (typeof p.nombre === 'string') p.nombre = p.nombre.trim();
    if (typeof p.descripcion === 'string') p.descripcion = p.descripcion.trim();
    if (typeof p.tipoEpaEnum === 'string') p.tipoEpaEnum = p.tipoEpaEnum.trim();

  }

  private static validar(p: WikiTipoEpaProps): void {
    if (typeof p.nombre !== 'string' || p.nombre.trim() === '') {
      throw new ReglaNegocioError('El campo nombre es obligatorio');
    }
    if (typeof p.tipoEpaEnum !== 'string' || p.tipoEpaEnum.trim() === '') {
      throw new ReglaNegocioError('El campo tipoEpaEnum es obligatorio');
    }

  }

  get id(): number | null {
    return this.props.id;
  }

  get datos(): Readonly<WikiTipoEpaProps> {
    return this.props;
  }

  /** Lo que se envía al cliente (sin campos secretos). */
  toJSON(): Partial<WikiTipoEpaProps> {
    const copia = { ...this.props };

    return copia;
  }
}
