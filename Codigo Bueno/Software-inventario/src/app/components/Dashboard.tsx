import { useEffect, useState } from "react";
import { Layout } from "./Layout";
import { ApiService } from "../services/ApiService";
import { Package, TrendingUp, AlertTriangle, DollarSign } from "lucide-react";

export function Dashboard() {
  const api = ApiService.getInstance();

  const [products, setProducts] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const [p, m] = await Promise.all([
        api.getProducts(),
        api.getMovements(),
      ]);

      setProducts(Array.isArray(p) ? p : []);
      setMovements(Array.isArray(m) ? m : []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // 📊 ESTADÍSTICAS
  const totalProducts = products.length;

  const totalStock = products.reduce(
    (acc, p) => acc + (parseInt(p.stock) || 0),
    0
  );

  const lowStock = products.filter(
    (p) => p.stock <= (p.minStock || 5)
  ).length;

  const totalSales = movements
    .filter((m) => m.type === "out")
    .reduce((acc, m) => acc + (parseInt(m.quantity) || 0), 0);

  if (loading) {
    return (
      <Layout>
        <div className="p-6">Cargando dashboard...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 space-y-6">

        {/* 🔥 TARJETAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

          <div className="bg-white p-5 rounded-xl shadow">
            <div className="flex items-center gap-3">
              <Package className="text-blue-600" />
              <div>
                <p className="text-gray-500 text-sm">Productos</p>
                <h2 className="text-2xl font-bold">{totalProducts}</h2>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-green-600" />
              <div>
                <p className="text-gray-500 text-sm">Ventas</p>
                <h2 className="text-2xl font-bold">{totalSales}</h2>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow">
            <div className="flex items-center gap-3">
              <DollarSign className="text-yellow-600" />
              <div>
                <p className="text-gray-500 text-sm">Stock Total</p>
                <h2 className="text-2xl font-bold">{totalStock}</h2>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-600" />
              <div>
                <p className="text-gray-500 text-sm">Stock Bajo</p>
                <h2 className="text-2xl font-bold">{lowStock}</h2>
              </div>
            </div>
          </div>

        </div>

        {/* 📦 ÚLTIMOS PRODUCTOS */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-bold mb-4">Últimos productos</h3>

          {products.slice(0, 5).map((p) => (
            <div
              key={p.id}
              className="flex justify-between border-b py-2"
            >
              <span>{p.name}</span>
              <span className="text-gray-500">
                Stock: {p.stock}
              </span>
            </div>
          ))}
        </div>

        {/* 📊 MOVIMIENTOS RECIENTES */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-bold mb-4">Movimientos recientes</h3>

          {movements.slice(0, 5).map((m) => (
            <div
              key={m.id}
              className="flex justify-between border-b py-2"
            >
              <span>{m.type === "in" ? "Entrada" : "Salida"}</span>
              <span>{m.quantity}</span>
            </div>
          ))}
        </div>

      </div>
    </Layout>
  );
}