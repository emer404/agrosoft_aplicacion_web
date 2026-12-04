import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

export type CategoriaFitosanitaria = 'plagas' | 'enfermedades' | 'arvenses';
export type Severidad = 'Alta' | 'Media' | 'Baja';

export interface RegistroFitosanitario {
  id: string;
  nombre: string;
  nombreCientifico: string;
  cultivos: string[];
  severidad: Severidad;
  /** Porcentaje del área o de plantas afectadas (0-100). */
  incidencia: number;
  /** Fecha ISO corta: YYYY-MM-DD. */
  ultimaDeteccion: string;
}

type Formulario = Omit<RegistroFitosanitario, 'id'>;

interface Props {
  abierto: boolean;
  categoria: CategoriaFitosanitaria;
  registroEditar?: RegistroFitosanitario | null;
  onGuardar: (datos: Formulario, id?: string) => void;
  onCerrar: () => void;
}

/* ── Etiquetas según la pestaña activa ────────────────────── */
const ETIQUETAS: Record<
  CategoriaFitosanitaria,
  { singular: string; nombre: string; cientifico: string; ejemplo: string; competencia: string }
> = {
  plagas: {
    singular: 'plaga',
    nombre: 'Nombre común de la plaga',
    cientifico: 'Nombre científico',
    ejemplo: 'Ej: Broca del café',
    competencia: 'Severidad',
  },
  enfermedades: {
    singular: 'enfermedad',
    nombre: 'Nombre de la enfermedad',
    cientifico: 'Agente causal',
    ejemplo: 'Ej: Roya del café',
    competencia: 'Severidad',
  },
  arvenses: {
    singular: 'arvense',
    nombre: 'Nombre común de la arvense',
    cientifico: 'Nombre científico',
    ejemplo: 'Ej: Coquito',
    competencia: 'Competencia',
  },
};

const SEVERIDADES: Severidad[] = ['Alta', 'Media', 'Baja'];

const HOY = new Date().toISOString().slice(0, 10);

const VACIO: Formulario = {
  nombre: '',
  nombreCientifico: '',
  cultivos: [],
  severidad: 'Media',
  incidencia: 0,
  ultimaDeteccion: HOY,
};

export function FitosanidadModal({
  abierto,
  categoria,
  registroEditar,
  onGuardar,
  onCerrar,
}: Props) {
  /* El formulario se inicializa al montarse: la página vuelve a montar el
     modal cada vez que se abre (con `key` según el registro). */
  const inicial: Formulario = registroEditar
    ? {
        nombre: registroEditar.nombre,
        nombreCientifico: registroEditar.nombreCientifico,
        cultivos: registroEditar.cultivos,
        severidad: registroEditar.severidad,
        incidencia: registroEditar.incidencia,
        ultimaDeteccion: registroEditar.ultimaDeteccion,
      }
    : VACIO;

  const [form, setForm] = useState<Formulario>(inicial);
  const [cultivosTexto, setCultivosTexto] = useState(inicial.cultivos.join(', '));
  const [errores, setErrores] = useState<Partial<Record<keyof Formulario, string>>>({});
  const primerCampoRef = useRef<HTMLInputElement>(null);

  const etiquetas = ETIQUETAS[categoria];

  /* Enfocar el primer campo al abrir */
  useEffect(() => {
    if (!abierto) return;
    const foco = setTimeout(() => primerCampoRef.current?.focus(), 50);
    return () => clearTimeout(foco);
  }, [abierto]);

  /* Cerrar con Escape */
  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [abierto, onCerrar]);

  const set = <K extends keyof Formulario>(campo: K, valor: Formulario[K]) =>
    setForm((prev) => ({ ...prev, [campo]: valor }));

  const validar = (): boolean => {
    const nuevos: Partial<Record<keyof Formulario, string>> = {};
    if (!form.nombre.trim()) nuevos.nombre = 'El nombre es obligatorio.';
    if (!form.ultimaDeteccion) nuevos.ultimaDeteccion = 'Indica la última detección.';
    if (form.incidencia < 0 || form.incidencia > 100)
      nuevos.incidencia = 'Debe estar entre 0 y 100.';
    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validar()) return;

    onGuardar(
      {
        ...form,
        nombre: form.nombre.trim(),
        nombreCientifico: form.nombreCientifico.trim(),
        cultivos: cultivosTexto
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
      },
      registroEditar?.id,
    );
  };

  if (!abierto) return null;

  const esEdicion = Boolean(registroEditar);

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="fitosanidad-modal-title"
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="fitosanidad-modal-title" className="modal-title">
            {esEdicion ? `Editar ${etiquetas.singular}` : `Registrar ${etiquetas.singular}`}
          </h2>
          <button className="modal-close" onClick={onCerrar} aria-label="Cerrar">
            <X className="w-4 h-4" strokeWidth={2.4} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="f-nombre">
                {etiquetas.nombre}
              </label>
              <input
                id="f-nombre"
                ref={primerCampoRef}
                className={`form-input${errores.nombre ? ' form-input-error' : ''}`}
                type="text"
                placeholder={etiquetas.ejemplo}
                value={form.nombre}
                onChange={(e) => set('nombre', e.target.value)}
              />
              {errores.nombre && <p className="form-error">{errores.nombre}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="f-cientifico">
                {etiquetas.cientifico}
              </label>
              <input
                id="f-cientifico"
                className="form-input"
                type="text"
                placeholder="Ej: Hypothenemus hampei"
                value={form.nombreCientifico}
                onChange={(e) => set('nombreCientifico', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="f-cultivos">
                Cultivos afectados
              </label>
              <input
                id="f-cultivos"
                className="form-input"
                type="text"
                placeholder="Sepáralos con comas: Café, Cacao"
                value={cultivosTexto}
                onChange={(e) => setCultivosTexto(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="f-severidad">
                  {etiquetas.competencia}
                </label>
                <select
                  id="f-severidad"
                  className="form-input"
                  value={form.severidad}
                  onChange={(e) => set('severidad', e.target.value as Severidad)}
                >
                  {SEVERIDADES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f-incidencia">
                  Incidencia (%)
                </label>
                <input
                  id="f-incidencia"
                  className={`form-input${errores.incidencia ? ' form-input-error' : ''}`}
                  type="number"
                  min="0"
                  max="100"
                  value={form.incidencia}
                  onChange={(e) => set('incidencia', Number(e.target.value))}
                />
                {errores.incidencia && <p className="form-error">{errores.incidencia}</p>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="f-deteccion">
                Última detección
              </label>
              <input
                id="f-deteccion"
                className={`form-input${errores.ultimaDeteccion ? ' form-input-error' : ''}`}
                type="date"
                value={form.ultimaDeteccion}
                onChange={(e) => set('ultimaDeteccion', e.target.value)}
              />
              {errores.ultimaDeteccion && (
                <p className="form-error">{errores.ultimaDeteccion}</p>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              {esEdicion ? 'Guardar cambios' : `Registrar ${etiquetas.singular}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FitosanidadModal;
