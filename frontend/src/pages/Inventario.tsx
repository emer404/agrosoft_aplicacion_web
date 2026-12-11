import { useState, useEffect, useMemo } from "react";
import AlertaBanner from "../components/AlertaBanner";
import InventarioTabla from "../components/InventarioTabla";
import ProductoModal from "../components/ProductoModal";
import MovimientoModal from "../components/MovimientoModal";
import AppShell from "../components/AppShell";
// Importamos usando la nueva estructura separada
import { getInsumos } from "../api/insumos/insumosQueries";
import { createInsumo, updateInsumo, deleteInsumo } from "../api/insumos/insumosMutations";
import { createMovimientoInsumos } from "../api/movimiento_insumos/movimiento_insumosMutations";
import type { TipoMovimientoInsumo } from "../api/movimiento_insumos/movimiento_insumosTypes";
import type { InsumoBackend, UpdateInsumoDto } from "../api/insumos/insumosTypes";

// Tipo de UI (frontend) - diferente al tipo del backend
export interface Producto {
  id: string;
  nombre: string;
  categoria: string;
  cantidad: number;
  unidad: 'L' | 'kg' | string;
  stockMinimo: number;
}

// Función de mapeo: Backend → Frontend
const mapInsumoToProducto = (insumo: InsumoBackend): Producto => ({
  id: String(insumo.id),
  nombre: insumo.nombre,
  categoria: insumo.descripcion || 'Sin categoría',
  cantidad: insumo.stockUso,
  unidad: insumo.unidadUso as 'L' | 'kg' | string,
  stockMinimo: 5,
});

// Función de mapeo: Frontend → Backend (creación)
// El modal todavía no captura costo: se crea en 0 y activo.
const mapProductoToInsumoCreacion = (producto: Omit<Producto, 'id'>) => ({
  nombre: producto.nombre,
  descripcion: producto.categoria,
  stockUso: producto.cantidad,
  unidadUso: producto.unidad,
  costoUnitario: 0,
  estado: 'activo',
});

/**
 * DTO de actualización: solo los campos que el usuario puede editar.
 * No incluye costoUnitario ni estado (los maneja el backend y los movimientos)
 * y solo envía descripción si la categoría realmente cambió, para no pisar la
 * descripción real del insumo en cada edición.
 */
const mapProductoToInsumoActualizacion = (
  producto: Omit<Producto, 'id'>,
  original: Producto,
): UpdateInsumoDto => {
  const dto: UpdateInsumoDto = {
    nombre: producto.nombre,
    stockUso: producto.cantidad,
    unidadUso: producto.unidad,
  };

  if (producto.categoria !== original.categoria) {
    dto.descripcion = producto.categoria;
  }

  return dto;
};

/** Minúsculas y sin acentos, para que "urea" encuentre "Urea 46%" y "fertilizante" también. */
const normalizar = (texto: string) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Extrae el mensaje que envía el backend para mostrarlo en el modal. */
const mensajeDeError = (err: unknown): string => {
  const respuesta = (
    err as { response?: { data?: { message?: string | string[] } } }
  ).response;
  const mensaje = respuesta?.data?.message;
  if (Array.isArray(mensaje)) return mensaje.join(" ");
  if (mensaje) return mensaje;
  return "No se pudo registrar el movimiento. Intenta de nuevo.";
};

function Inventario() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Búsqueda del topbar: cada pantalla filtra sus propios datos.
  const [busqueda, setBusqueda] = useState("");

  // Estado del modal de producto
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditando, setProductoEditando] = useState<Producto | null>(null);

  // Estado del modal de movimiento (entrada / salida)
  const [movimiento, setMovimiento] = useState<{
    producto: Producto;
    tipo: TipoMovimientoInsumo;
  } | null>(null);
  const [guardandoMovimiento, setGuardandoMovimiento] = useState(false);
  const [errorMovimiento, setErrorMovimiento] = useState<string | null>(null);
  const [errorOperacion, setErrorOperacion] = useState<string | null>(null);

  // Cargar productos desde la API al inicio
  useEffect(() => {
    const loadProductos = async () => {
      try {
        // Usamos la nueva función getInsumos
        const data = await getInsumos();
        // Mapeamos de InsumoBackend a Producto (UI)
        const productosMapeados = data.map(mapInsumoToProducto);
        setProductos(productosMapeados);
        setError(null);
      } catch (err) {
        console.error("Error cargando productos:", err);
        setError("Error al cargar los productos del servidor");
        // Datos de fallback si falla la API
        setProductos([
          { id: "1", nombre: "Propiconazol 25%", categoria: "Fungicida",    cantidad: 12,  unidad: "L",  stockMinimo: 5  },
          { id: "2", nombre: "Mancozeb 80%",     categoria: "Fungicida",    cantidad: 3,   unidad: "kg", stockMinimo: 5  },
          { id: "3", nombre: "Urea 46%",         categoria: "Fertilizante", cantidad: 200, unidad: "kg", stockMinimo: 50 },
          { id: "4", nombre: "DAP 18-46-0",      categoria: "Fertilizante", cantidad: 0,   unidad: "kg", stockMinimo: 50 },
          { id: "5", nombre: "Glifosato 48%",    categoria: "Herbicida",    cantidad: 20,  unidad: "L",  stockMinimo: 10 },
          { id: "6", nombre: "Cypermethrin",     categoria: "Insecticida",  cantidad: 4,   unidad: "L",  stockMinimo: 5  },
        ]);
      } finally {
        setLoading(false);
      }
    };

    loadProductos();
  }, []);

  // 1. Abrir el registro de entrada para un producto
  const handleEntrada = (id: string) => {
    const current = productos.find((p) => p.id === id);
    if (!current) return;
    setErrorMovimiento(null);
    setMovimiento({ producto: current, tipo: "entrada" });
  };

  // 2. Abrir el registro de salida para un producto
  const handleSalida = (id: string) => {
    const current = productos.find((p) => p.id === id);
    if (!current) return;
    setErrorMovimiento(null);
    setMovimiento({ producto: current, tipo: "salida" });
  };

  // 3. Registrar el movimiento en el backend (stock + auditoría)
  const registrarMovimiento = async (datos: {
    cantidadUso: number;
    descripcion?: string;
  }) => {
    if (!movimiento) return;

    setGuardandoMovimiento(true);
    setErrorMovimiento(null);
    setErrorOperacion(null);

    try {
      await createMovimientoInsumos({
        insumoId: Number(movimiento.producto.id),
        tipo: movimiento.tipo,
        cantidadUso: datos.cantidadUso,
        descripcion: datos.descripcion,
      });
    } catch (err) {
      console.error("Error registrando movimiento:", err);
      setErrorMovimiento(mensajeDeError(err));
      setGuardandoMovimiento(false);
      return;
    }

    setMovimiento(null);
    setGuardandoMovimiento(false);

    // El stock y el costo los recalcula el backend: se recarga la lista para
    // no mostrar valores calculados en el cliente.
    try {
      const data = await getInsumos();
      setProductos(data.map(mapInsumoToProducto));
    } catch (err) {
      console.error("Error recargando inventario:", err);
      setErrorOperacion(
        "El movimiento se registró, pero no se pudo refrescar el inventario. Recarga la página."
      );
    }
  };

  const cerrarMovimiento = () => {
    if (guardandoMovimiento) return;
    setMovimiento(null);
    setErrorMovimiento(null);
  };

  // 4. Eliminar producto (con confirmación)
  const handleDelete = async (id: string) => {
    if (window.confirm("¿Estás seguro de eliminar este insumo del inventario?")) {
      try {
        // Usamos la nueva función deleteInsumo
        await deleteInsumo(Number(id));
        setProductos(productos.filter((p) => p.id !== id));
      } catch (err) {
        console.error("Error eliminando producto:", err);
        // Fallback: eliminar localmente
        setProductos(productos.filter((p) => p.id !== id));
      }
    }
  };

  // 5. Abrir modal en modo edición
  const handleEdit = (producto: Producto) => {
    setProductoEditando(producto);
    setModalAbierto(true);
  };

  // 6. Guardar desde el modal (crear o actualizar)
  const handleGuardar = async (datos: Omit<Producto, "id">, id?: string) => {
    try {
      if (id) {
        // Actualizar producto existente sin borrar costo ni descripción
        const original = productoEditando ?? productos.find((p) => p.id === id);
        if (!original) return;

        const dto = mapProductoToInsumoActualizacion(datos, original);
        const updated = await updateInsumo(Number(id), dto);
        setProductos(productos.map((p) => p.id === id ? mapInsumoToProducto(updated) : p));
      } else {
        // Crear producto nuevo
        const dto = mapProductoToInsumoCreacion(datos);
        const nuevo = await createInsumo(dto);
        setProductos([...productos, mapInsumoToProducto(nuevo)]);
      }
      setModalAbierto(false);
      setProductoEditando(null);
    } catch (err) {
      console.error("Error guardando producto:", err);
      // Fallback: guardar localmente
      if (id) {
        setProductos(productos.map((p) => p.id === id ? { ...p, ...datos } : p));
      } else {
        const nuevoId = String(Date.now());
        setProductos([...productos, { id: nuevoId, ...datos }]);
      }
      setModalAbierto(false);
      setProductoEditando(null);
    }
  };

  // 7. Cerrar modal sin guardar
  const handleCerrarModal = () => {
    setModalAbierto(false);
    setProductoEditando(null);
  };

  // 8. Filtrar por nombre y categoría con el texto del topbar
  const textoBusqueda = busqueda.trim();
  const visibles = useMemo(() => {
    const texto = normalizar(textoBusqueda);
    if (!texto) return productos;
    return productos.filter(
      (p) =>
        normalizar(p.nombre).includes(texto) ||
        normalizar(p.categoria).includes(texto),
    );
  }, [productos, textoBusqueda]);

  return (
    <AppShell
      placeholder="Buscar insumo o categoría..."
      busqueda={busqueda}
      onBuscar={setBusqueda}
    >
      {/* Page header */}
      <div className="page-header animate-fadeIn">
        <div>
          <div className="page-header-eyebrow">
            Stock e inventario
          </div>
          <p className="page-header-sub">Control de insumos y materiales de la finca</p>
        </div>
        <button className="btn-primary" onClick={() => { setProductoEditando(null); setModalAbierto(true); }}>
          + Agregar producto
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <p className="text-gray-500">Cargando productos...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          <p>{error}</p>
          <p className="text-sm mt-1">Mostrando datos de ejemplo. Verifica que el backend esté corriendo en http://localhost:3000</p>
        </div>
      ) : (
        <>
          {errorOperacion && (
            <div
              className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4"
              role="alert"
            >
              <div className="flex items-start justify-between gap-3">
                <p>{errorOperacion}</p>
                <button
                  className="underline"
                  onClick={() => setErrorOperacion(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          )}

          <AlertaBanner productos={productos} />

          {textoBusqueda && (
            <p
              className="text-[12.5px] text-[#94a3b8] mb-2"
              role="status"
              aria-live="polite"
            >
              {visibles.length} de {productos.length} insumos para «{textoBusqueda}»
            </p>
          )}

          <InventarioTabla
            productos={visibles}
            mensajeVacio={
              textoBusqueda
                ? `Sin resultados para «${textoBusqueda}»`
                : undefined
            }
            onEntrada={handleEntrada}
            onSalida={handleSalida}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </>
      )}

      {/* Modal agregar / editar */}
      <ProductoModal
        abierto={modalAbierto}
        productoEditar={productoEditando}
        onGuardar={handleGuardar}
        onCerrar={handleCerrarModal}
      />

      {/* Modal registrar entrada / salida */}
      <MovimientoModal
        abierto={movimiento !== null}
        producto={movimiento?.producto ?? null}
        tipo={movimiento?.tipo ?? "entrada"}
        guardando={guardandoMovimiento}
        error={errorMovimiento}
        onGuardar={registrarMovimiento}
        onCerrar={cerrarMovimiento}
      />
    </AppShell>
  );
}

export default Inventario;
