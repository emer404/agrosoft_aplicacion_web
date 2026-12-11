import { ReglaNegocioError } from '../../../shared/domain/errors/domain.error';

/** Fecha actual en la zona horaria de Colombia (YYYY-MM-DD). */
const hoyBogota = (): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());

/** Datos de epas tal como los maneja el dominio. */
export interface EpaProps {
  id: number | null;
  nombre: string;
  tipoEpa: string;
  nombreCientifico?: string | null;
  agenteCausal?: string | null;
  severidad: string;
  incidencia: number;
  ultimaDeteccion?: string | null;
  cultivosAfectados?: string[] | null;
  descripcion?: string | null;
  sintomas?: string | null;
  manejoYControl?: string | null;
  mesesProbables?: number[] | null;
  temporadas?: string[] | null;
  notasEstacionalidad?: string | null;
  fotosSintomas?: string[] | null;
  fotosGenerales?: string[] | null;
  tags?: string[] | null;
  creadoPorUsuarioId?: number | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

/**
 * Entidad de dominio Epa (tabla epas).
 * Valida las reglas de negocio antes de que el dato llegue a la base.
 */
export class Epa {
  private constructor(private readonly props: EpaProps) {}

  /** Crea una entidad nueva validando sus reglas. */
  static crear(datos: Omit<EpaProps, 'id'>): Epa {
    const p = { id: null, ...datos } as EpaProps;
    Epa.normalizar(p);
    // Registrar una plaga/enfermedad es detectarla: si no viene fecha de
    // detección se asume hoy (Bogotá), para que la EPA no nazca sin fecha
    // y quede fuera de los filtros por periodo (p. ej. el Dashboard).
    if (!p.ultimaDeteccion) p.ultimaDeteccion = hoyBogota();
    Epa.validar(p);
    return new Epa(p);
  }

  /** Reconstruye la entidad desde la base (sin volver a validar). */
  static reconstruir(props: EpaProps): Epa {
    return new Epa(props);
  }

  /** Devuelve una copia con los cambios aplicados y validados. */
  actualizar(cambios: Partial<EpaProps>): Epa {
    const p = { ...this.props, ...cambios, id: this.props.id } as EpaProps;
    Epa.normalizar(p);
    Epa.validar(p);
    return new Epa(p);
  }

  private static normalizar(p: EpaProps): void {
    if (typeof p.nombre === 'string') p.nombre = p.nombre.trim();
    if (typeof p.tipoEpa === 'string') p.tipoEpa = p.tipoEpa.trim();
    if (typeof p.nombreCientifico === 'string') p.nombreCientifico = p.nombreCientifico.trim();
    if (typeof p.agenteCausal === 'string') p.agenteCausal = p.agenteCausal.trim();
    if (typeof p.severidad === 'string') p.severidad = p.severidad.trim();
    if (typeof p.ultimaDeteccion === 'string') p.ultimaDeteccion = p.ultimaDeteccion.trim();
    if (typeof p.descripcion === 'string') p.descripcion = p.descripcion.trim();
    if (typeof p.sintomas === 'string') p.sintomas = p.sintomas.trim();
    if (typeof p.manejoYControl === 'string') p.manejoYControl = p.manejoYControl.trim();
    if (typeof p.notasEstacionalidad === 'string') p.notasEstacionalidad = p.notasEstacionalidad.trim();

  }

  private static validar(p: EpaProps): void {
    if (typeof p.nombre !== 'string' || p.nombre.trim() === '') {
      throw new ReglaNegocioError('El campo nombre es obligatorio');
    }
    if (typeof p.tipoEpa !== 'string' || p.tipoEpa.trim() === '') {
      throw new ReglaNegocioError('El campo tipoEpa es obligatorio');
    }

  }

  get id(): number | null {
    return this.props.id;
  }

  get datos(): Readonly<EpaProps> {
    return this.props;
  }

  /** Lo que se envía al cliente (sin campos secretos). */
  toJSON(): Partial<EpaProps> {
    const copia = { ...this.props };

    return copia;
  }
}
