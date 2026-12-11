import { useEffect, useRef, useState } from "react";
import type { Producto } from "../App";
import type { TipoMovimientoInsumo } from "../api/movimiento_insumos/movimiento_insumosTypes";

interface Props {
  abierto: boolean;
  producto: Producto | null;
  tipo: TipoMovimientoInsumo;
  guardando: boolean;
  error: string | null;
  onGuardar: (datos: { cantidadUso: number; descripcion?: string }) => void;
  onCerrar: () => void;
}

/**
 * Registro de una entrada o salida de inventario.
 *
 * Pide la cantidad real (no un incremento de 1) y una descripción para el
 * historial. El stock no se edita aquí: el backend crea el movimiento y
 * actualiza el stock en una sola transacción.
 */
export function MovimientoModal({
  abierto,
  producto,
  tipo,
  guardando,
  error,
  onGuardar,
  onCerrar,
}: Props) {
  const [cantidad, setCantidad] = useState("1");
  const [descripcion, setDescripcion] = useState("");
  const [errores, setErrores] = useState<{ cantidad?: string }>({});
  const cantidadRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (abierto) {
      setCantidad("1");
      setDescripcion("");
      setErrores({});
      setTimeout(() => cantidadRef.current?.focus(), 50);
    }
  }, [abierto, producto, tipo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !guardando) onCerrar();
    };
    if (abierto) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto, guardando, onCerrar]);

  if (!abierto || !producto) return null;

  const esEntrada = tipo === "entrada";
  const titulo = esEntrada ? "Registrar entrada" : "Registrar salida";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valor = Number(cantidad);

    if (!Number.isFinite(valor) || valor <= 0) {
      setErrores({ cantidad: "La cantidad debe ser mayor que cero." });
      return;
    }
    if (!esEntrada && valor > producto.cantidad) {
      setErrores({
        cantidad: `Solo hay ${producto.cantidad} ${producto.unidad} disponibles.`,
      });
      return;
    }

    setErrores({});
    onGuardar({
      cantidadUso: valor,
      descripcion: descripcion.trim() || undefined,
    });
  };

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !guardando) onCerrar();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="movimiento-title"
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="movimiento-title" className="modal-title">
            {titulo}
          </h2>
          <button
            className="modal-close"
            onClick={onCerrar}
            aria-label="Cerrar"
            disabled={guardando}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <p className="text-[12.5px] text-[#64748b] -mt-1">
              <strong>{producto.nombre}</strong> · stock actual{" "}
              {producto.cantidad} {producto.unidad}
            </p>

            <div className="form-group">
              <label className="form-label" htmlFor="f-mov-cantidad">
                Cantidad ({producto.unidad})
              </label>
              <input
                id="f-mov-cantidad"
                ref={cantidadRef}
                className={`form-input${errores.cantidad ? " form-input-error" : ""}`}
                type="number"
                min="0"
                step="any"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                disabled={guardando}
              />
              {errores.cantidad && (
                <p className="form-error">{errores.cantidad}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="f-mov-descripcion">
                Descripción (opcional)
              </label>
              <input
                id="f-mov-descripcion"
                className="form-input"
                type="text"
                maxLength={500}
                placeholder={
                  esEntrada
                    ? "Ej: compra a proveedor, factura 123"
                    : "Ej: aplicación en lote norte"
                }
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                disabled={guardando}
              />
              <p className="form-hint">
                Queda guardada en el historial de movimientos del insumo.
              </p>
            </div>

            {error && <p className="form-error">{error}</p>}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={onCerrar}
              disabled={guardando}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={guardando}>
              {guardando ? "Registrando..." : titulo}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MovimientoModal;
