import { useState, useEffect } from "react";
import { Layout } from "./Layout";
import { ApiService } from "../services/ApiService";
import { AuthManager } from "../services/DesignPatterns";
import { Plus, Trash2, FolderTree, Tag } from "lucide-react";
import { toast } from "sonner";

export function Categories() {
  const [categories, setCategories] = useState<any[]>([]); // ✅ FALTABA ESTO
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    color: "#3B82F6",
  });

  const api = ApiService.getInstance();
  const authManager = AuthManager.getInstance();
  const user = authManager.getUser();

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);

      const data = await api.getCategories();

      // ✅ NORMALIZAR RESPUESTA
      setCategories(
        Array.isArray(data)
          ? data
          : data.categories || data.data || []
      );

    } catch (error: any) {
      toast.error("Error cargando categorías: " + error.message);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await api.createCategory(formData);

      // ✅ AGREGAR SIN RECARGAR
      const newCategory =
        response.category || response.data || response;

      setCategories((prev) => [...prev, newCategory]);

      toast.success("Categoría creada exitosamente");

      resetForm();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`¿Eliminar categoría "${name}"?`)) return;

    try {
      await api.deleteCategory(id);

      // ✅ ELIMINAR SIN RECARGAR
      setCategories((prev) => prev.filter((c) => c.id !== id));

      toast.success("Categoría eliminada");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      color: "#3B82F6",
    });
    setShowModal(false);
  };

  const canEdit = user?.role === "admin" || user?.role === "manager";
  const canDelete = user?.role === "admin";

  const colorOptions = [
    { value: "#3B82F6", label: "Azul" },
    { value: "#10B981", label: "Verde" },
    { value: "#F59E0B", label: "Naranja" },
    { value: "#EF4444", label: "Rojo" },
    { value: "#8B5CF6", label: "Púrpura" },
    { value: "#EC4899", label: "Rosa" },
    { value: "#06B6D4", label: "Cyan" },
    { value: "#6366F1", label: "Índigo" },
  ];

  return (
    <Layout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Categorías</h2>
            <p className="text-gray-600">Organiza tus productos por categorías</p>
          </div>

          {canEdit && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
            >
              <Plus className="w-5 h-5" />
              Nueva Categoría
            </button>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <p>Cargando...</p>
        ) : !Array.isArray(categories) || categories.length === 0 ? (
          <p>No hay categorías</p>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {categories.map((category) => (
              <div key={category.id} className="bg-white p-4 shadow rounded">

                <div className="flex justify-between">
                  <Tag />
                </div>

                <h3>{category.name}</h3>
                <p>{category.description}</p>

                {canDelete && (
                  <button onClick={() => handleDelete(category.id, category.name)}>
                    <Trash2 />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div>
          <form onSubmit={handleSubmit}>
            <input
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Nombre"
            />

            <button type="submit">Crear</button>
          </form>
        </div>
      )}
    </Layout>
  );
}