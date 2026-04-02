import { useEffect, useState } from "react";
import { Layout } from "./Layout";
import { ApiService } from "../services/ApiService";
import { AuthManager } from "../services/DesignPatterns";

export function Products() {
  const api = ApiService.getInstance();
  const auth = AuthManager.getInstance();
  const user = auth.getUser();

  const [products, setProducts] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    sku: "",
    price: "",
    stock: "",
    hasIVA: false,
  });

  // ================= LOAD =================
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await api.getProducts();

      const clean = Array.isArray(data)
        ? data
        : data?.products || [];

      setProducts(clean);
      setFiltered(clean);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ================= SEARCH =================
  useEffect(() => {
    const result = products.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(result);
  }, [search, products]);

  // ================= CREATE / UPDATE =================
  const handleSave = async () => {
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      };

      if (editingId) {
        await api.updateProduct(editingId, payload);
      } else {
        await api.createProduct(payload);
      }

      resetForm();
      loadProducts();

    } catch (err) {
      console.error(err);
      alert("Error guardando producto");
    }
  };

  // ================= EDIT =================
  const handleEdit = (p: any) => {
    setForm({
      name: p.name,
      sku: p.sku,
      price: p.price,
      stock: p.stock,
      hasIVA: p.has_iva == 1,
    });

    setEditingId(p.id);
    setShowForm(true);
  };

  // ================= DELETE =================
  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar producto?")) return;

    try {
      await api.deleteProduct(id);
      loadProducts();
    } catch (err) {
      console.error(err);
      alert("Error eliminando");
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({
      name: "",
      sku: "",
      price: "",
      stock: "",
      hasIVA: false,
    });
  };

  // ================= PERMISOS =================
  const canEdit = user?.role === "admin" || user?.role === "manager";
  const canDelete = user?.role === "admin";

  // ================= UI =================
  return (
    <Layout>
      <div className="p-6 space-y-4">

        {/* HEADER */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Productos</h1>

          {canEdit && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              + Nuevo
            </button>
          )}
        </div>

        {/* BUSCADOR */}
        <input
          type="text"
          placeholder="Buscar producto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 w-full rounded"
        />

        {/* ================= MODAL ================= */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded-xl shadow w-96 space-y-3">

              <h2 className="text-lg font-bold">
                {editingId ? "Editar Producto" : "Nuevo Producto"}
              </h2>

              <input
                placeholder="Nombre"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                className="border p-2 w-full"
              />

              <input
                placeholder="SKU"
                value={form.sku}
                onChange={(e) =>
                  setForm({ ...form, sku: e.target.value })
                }
                className="border p-2 w-full"
              />

              <input
                type="number"
                placeholder="Precio"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
                className="border p-2 w-full"
              />

              <input
                type="number"
                placeholder="Stock"
                value={form.stock}
                onChange={(e) =>
                  setForm({ ...form, stock: e.target.value })
                }
                className="border p-2 w-full"
              />

              <label className="flex gap-2">
                <input
                  type="checkbox"
                  checked={form.hasIVA}
                  onChange={(e) =>
                    setForm({ ...form, hasIVA: e.target.checked })
                  }
                />
                Aplica IVA
              </label>

              <div className="flex justify-between mt-3">
                <button
                  onClick={resetForm}
                  className="bg-gray-400 text-white px-3 py-1 rounded"
                >
                  Cancelar
                </button>

                <button
                  onClick={handleSave}
                  className="bg-green-600 text-white px-3 py-1 rounded"
                >
                  Guardar
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ================= LISTA ================= */}
        {loading ? (
          <p>Cargando...</p>
        ) : filtered.length === 0 ? (
          <p>No hay productos</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

            {filtered.map((p) => {
              const lowStock = p.stock <= (p.min_stock || 5);

              return (
                <div
                  key={p.id}
                  className={`rounded-xl shadow p-5 transition hover:scale-105
                  ${lowStock ? "bg-red-50 border border-red-300" : "bg-white"}
                  `}
                >

                  <div className="flex justify-between">
                    <h2 className="font-bold">{p.name}</h2>

                    {p.has_iva && (
                      <span className="bg-green-200 text-green-700 text-xs px-2 rounded">
                        IVA
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-gray-500">{p.sku}</p>

                  <p className="text-xl font-bold text-blue-600">
                    ${p.price}
                  </p>

                  <p>Stock: {p.stock}</p>

                  {lowStock && (
                    <p className="text-red-600 text-xs">
                      ⚠ Stock bajo
                    </p>
                  )}

                  {/* BOTONES */}
                  <div className="flex gap-2 mt-3">
                    {canEdit && (
                      <button
                        onClick={() => handleEdit(p)}
                        className="bg-yellow-500 text-white px-2 py-1 rounded"
                      >
                        Editar
                      </button>
                    )}

                    {canDelete && (
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="bg-red-600 text-white px-2 py-1 rounded"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>

                </div>
              );
            })}

          </div>
        )}

      </div>
    </Layout>
  );
}