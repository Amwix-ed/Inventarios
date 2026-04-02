import { AuthManager } from "./DesignPatterns";

export class ApiService {
  private static instance: ApiService;
  private baseUrl = "http://localhost/inventario-api";
  private auth = AuthManager.getInstance();

  static getInstance() {
    if (!this.instance) this.instance = new ApiService();
    return this.instance;
  }

  // ================= HEADERS =================
  private getHeaders(requireAuth: boolean = true): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (requireAuth) {
      const token = this.auth.getToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  // ================= REQUEST BASE =================
  private async request(
    url: string,
    options: RequestInit = {},
    requireAuth: boolean = true
  ) {
    try {
      const res = await fetch(`${this.baseUrl}${url}`, {
        headers: this.getHeaders(requireAuth),
        ...options,
      });

      const text = await res.text();

      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error("❌ Respuesta inválida del servidor");
      }

      if (!res.ok) {
        throw new Error(data.error || `Error ${res.status}`);
      }

      return data;

    } catch (error: any) {
      if (error.message.includes("Failed to fetch")) {
        throw new Error("❌ No conecta con XAMPP (Apache apagado?)");
      }
      throw error;
    }
  }

  // ================= AUTH =================
  async login(email: string, password: string) {
    const data = await this.request(
      "/auth/login.php",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
      false // 🔥 NO requiere token
    );

    // 🔥 GUARDAR SESIÓN (CLAVE)
    if (data.access_token && data.user) {
      this.auth.setAuth(data.access_token, data.user);
    } else {
      throw new Error("Credenciales inválidas");
    }

    return data;
  }

  logout() {
    this.auth.logout(); // 🔥 limpia token y user
  }

  // ================= PRODUCTS =================
  async getProducts() {
  const data = await this.request("/products/index.php");

  // 🔥 NORMALIZAR RESPUESTA
  if (Array.isArray(data)) return data;

  if (data.products) return data.products;

  if (data.data) return data.data;

  return [];
}

  async getProduct(id: string) {
    return this.request(`/products/detail.php?id=${id}`);
  }

  async createProduct(product: any) {
    return this.request("/products/index.php", {
      method: "POST",
      body: JSON.stringify(product),
    });
  }

  async updateProduct(id: string, product: any) {
    return this.request(`/products/detail.php?id=${id}`, {
      method: "PUT",
      body: JSON.stringify(product),
    });
  }

  async deleteProduct(id: string) {
    return this.request(`/products/detail.php?id=${id}`, {
      method: "DELETE",
    });
  }

  // ================= CATEGORIES =================
  async getCategories() {
    const data = await this.request("/categories/index.php");

    return Array.isArray(data)
      ? data
      : data.categories || [];
  }

  async createCategory(category: any) {
    return this.request("/categories/index.php", {
      method: "POST",
      body: JSON.stringify(category),
    });
  }

  async deleteCategory(id: string) {
    return this.request(`/categories/detail.php?id=${id}`, {
      method: "DELETE",
    });
  }

  // ================= MOVEMENTS =================
  async getMovements() {
    const data = await this.request("/movements/index.php");

    return Array.isArray(data)
      ? data
      : data.movements || [];
  }

  async createMovement(movement: any) {
    return this.request("/movements/index.php", {
      method: "POST",
      body: JSON.stringify(movement),
    });
  }
}