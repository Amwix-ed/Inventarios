import { useState, useEffect } from "react";
import { Layout } from "./Layout";
import { ProductComponent } from "../services/DesignPatterns";
import { ApiService } from "../services/ApiService";
import {
  InventoryValuationContext,
  FIFOValuationStrategy,
  LIFOValuationStrategy,
  WeightedAverageStrategy,
  BaseProduct,
  DiscountDecorator,
  TaxDecorator,
  ShippingDecorator,
} from "../services/DesignPatterns";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  DollarSign,
  Package,
  TrendingUp,
  Download,
  Calculator,
  RefreshCcw,
} from "lucide-react";
import { toast } from "sonner";

// 🔥 FORMATO COP
const formatCOP = (value: number) => {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(value || 0);
};

export function Reports() {
  const api = ApiService.getInstance();

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [valuationStrategy, setValuationStrategy] = useState<
    "fifo" | "lifo" | "weighted"
  >("fifo");
  const [valuationResult, setValuationResult] = useState(0);
  const [decoratorDemo, setDecoratorDemo] = useState<any>(null);

  // ================= AUTO REFRESH 🔥 =================
  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 5000); // 🔥 cada 5 segundos

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (products.length > 0) calculateValuation();
  }, [valuationStrategy, products]);

  // ================= LOAD =================
  const loadData = async () => {
    try {
      setLoading(true);

      const data = await api.getProducts();

      const cleanProducts = Array.isArray(data)
        ? data
        : data.products || data.data || [];

      setProducts(cleanProducts);

      demonstrateDecorator();

    } catch (error: any) {
      toast.error("Error cargando reportes: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // ================= STRATEGY =================
  const calculateValuation = () => {
    let strategy;

    switch (valuationStrategy) {
      case "fifo":
        strategy = new FIFOValuationStrategy();
        break;
      case "lifo":
        strategy = new LIFOValuationStrategy();
        break;
      case "weighted":
        strategy = new WeightedAverageStrategy();
        break;
      default:
        strategy = new FIFOValuationStrategy();
    }

    const context = new InventoryValuationContext(strategy);
    const result = context.executeValuation(products);

    setValuationResult(result || 0);
  };

  // ================= DECORATOR =================
  const demonstrateDecorator = () => {
    let product: ProductComponent = new BaseProduct("Laptop Demo", 1000000);

    product = new DiscountDecorator(product, 10);

    const hasIVA = false;

    if (hasIVA) {
      product = new TaxDecorator(product, 19);
    }

    product = new ShippingDecorator(product, 20000);

    setDecoratorDemo({
      basePrice: 1000000,
      finalPrice: product.getPrice(),
      description: product.getDescription(),
      hasIVA,
    });
  };

  // ================= DATA =================
  const totalValue = products.reduce(
    (sum, p) => sum + (p.stock || 0) * (p.price || 0),
    0
  );

  const totalStock = products.reduce(
    (sum, p) => sum + (p.stock || 0),
    0
  );

  const chartData = products
    .slice()
    .sort((a, b) => (b.stock || 0) * (b.price || 0) - (a.stock || 0) * (a.price || 0))
    .slice(0, 10)
    .map((p) => ({
      name: p.name?.substring(0, 12) || "N/A",
      valor: (p.stock || 0) * (p.price || 0),
    }));

  const stockData = products.slice(0, 6).map((p) => ({
    name: p.name?.substring(0, 10) || "N/A",
    value: p.stock || 0,
  }));

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444"];

  // ================= UI =================
  return (
    <Layout>
      <div className="space-y-6 p-6">

        {/* 🔥 HEADER */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Reportes</h1>

          <button
            onClick={loadData}
            className="bg-blue-600 text-white px-3 py-2 rounded flex gap-2 items-center"
          >
            <RefreshCcw size={16} /> Actualizar
          </button>
        </div>

        {/* ===== STATS ===== */}
        <div className="grid md:grid-cols-3 gap-6">
          <Stat title="Valor Inventario" value={formatCOP(totalValue)} icon={<DollarSign />} />
          <Stat title="Productos" value={products.length} icon={<Package />} />
          <Stat title="Stock Total" value={totalStock} icon={<TrendingUp />} />
        </div>

        {/* ===== STRATEGY ===== */}
        <div className="bg-white p-6 rounded-xl shadow">
          <div className="flex justify-between mb-4">
            <h2 className="font-bold flex gap-2 items-center">
              <Calculator /> Valoración
            </h2>

            <select
              value={valuationStrategy}
              onChange={(e) =>
                setValuationStrategy(e.target.value as any)
              }
              className="border p-2 rounded"
            >
              <option value="fifo">FIFO</option>
              <option value="lifo">LIFO</option>
              <option value="weighted">Promedio</option>
            </select>
          </div>

          <h3 className="text-2xl font-bold text-blue-600">
            {formatCOP(valuationResult)}
          </h3>
        </div>

        {/* ===== DECORATOR ===== */}
        {decoratorDemo && (
          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="font-bold mb-2">Cálculo de Precio</h2>

            <p className="text-gray-600 mb-4">
              {decoratorDemo.description}
            </p>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Precio base:</span>
                <span className="font-semibold">
                  {formatCOP(decoratorDemo.basePrice)}
                </span>
              </div>

              <div className="border-t pt-2 flex justify-between font-bold text-lg">
                <span>Total:</span>
                <span className="text-purple-600">
                  {formatCOP(decoratorDemo.finalPrice)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ===== CHARTS ===== */}
        {loading ? (
          <p>Cargando reportes...</p>
        ) : (
          <>
            <div className="bg-white p-6 rounded-xl shadow">
              <h2 className="font-bold mb-4">Top Productos</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value: any) => formatCOP(value)} />
                  <Bar dataKey="valor" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-xl shadow">
              <h2 className="font-bold mb-4">Distribución Stock</h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={stockData} dataKey="value">
                    {stockData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {/* ===== EXPORT ===== */}
        <button
          onClick={() => toast.success("Exportando reporte...")}
          className="bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2"
        >
          <Download /> Exportar
        </button>

      </div>
    </Layout>
  );
}

// ================= COMPONENTE =================
function Stat({ title, value, icon }: any) {
  return (
    <div className="bg-white p-6 rounded-xl shadow flex justify-between items-center">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-xl font-bold">{value}</p>
      </div>
      {icon}
    </div>
  );
}