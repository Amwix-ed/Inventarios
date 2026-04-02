import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

app.use('*', logger(console.log));

app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Health check
app.get("/make-server-9b5ab3c4/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Auth: Signup
app.post("/make-server-9b5ab3c4/auth/signup", async (c) => {
  try {
    const { email, password, name, role = "user" } = await c.req.json();

    if (!email || !password || !name) {
      return c.json({ error: "Email, password y name son requeridos" }, 400);
    }

    const users = await kv.getByPrefix("user:");
    const existingUser = users.find((u) => u.email === email);

    if (existingUser) {
      return c.json({ error: "El email ya está registrado" }, 400);
    }

    const userId = generateId("user");
    const newUser = {
      id: userId,
      email,
      password,
      name,
      role,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`user:${userId}`, newUser);

    const { password: _, ...userWithoutPassword } = newUser;
    return c.json({
      message: "Usuario creado exitosamente",
      user: userWithoutPassword,
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Auth: Login
app.post("/make-server-9b5ab3c4/auth/login", async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: "Email y password son requeridos" }, 400);
    }

    const users = await kv.getByPrefix("user:");
    const user = users.find((u) => u.email === email && u.password === password);

    if (!user) {
      return c.json({ error: "Credenciales inválidas" }, 401);
    }

    const { password: _, ...userWithoutPassword } = user;
    return c.json({
      access_token: user.id,
      user: userWithoutPassword,
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Products: Get all
app.get("/make-server-9b5ab3c4/products", async (c) => {
  try {
    const products = await kv.getByPrefix("product:");
    return c.json({ products });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Products: Create
app.post("/make-server-9b5ab3c4/products", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    const users = await kv.getByPrefix("user:");
    const user = users.find((u) => u.id === token);

    if (!user || (user.role !== "admin" && user.role !== "manager")) {
      return c.json({ error: "No tienes permisos" }, 403);
    }

    const productData = await c.req.json();
    const productId = generateId("prod");
    const newProduct = {
      id: productId,
      ...productData,
      stock: productData.stock || 0,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`product:${productId}`, newProduct);
    return c.json({ product: newProduct });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Products: Update
app.put("/make-server-9b5ab3c4/products/:id", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    const users = await kv.getByPrefix("user:");
    const user = users.find((u) => u.id === token);

    if (!user || (user.role !== "admin" && user.role !== "manager")) {
      return c.json({ error: "No tienes permisos" }, 403);
    }

    const id = c.req.param("id");
    const updates = await c.req.json();
    const product = await kv.get(`product:${id}`);

    if (!product) {
      return c.json({ error: "Producto no encontrado" }, 404);
    }

    const updatedProduct = { ...product, ...updates, id: product.id };
    await kv.set(`product:${id}`, updatedProduct);
    return c.json({ product: updatedProduct });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Products: Delete
app.delete("/make-server-9b5ab3c4/products/:id", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    const users = await kv.getByPrefix("user:");
    const user = users.find((u) => u.id === token);

    if (!user || user.role !== "admin") {
      return c.json({ error: "Solo administradores" }, 403);
    }

    const id = c.req.param("id");
    await kv.del(`product:${id}`);
    return c.json({ message: "Eliminado" });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Categories: Get all
app.get("/make-server-9b5ab3c4/categories", async (c) => {
  try {
    const categories = await kv.getByPrefix("category:");
    return c.json({ categories });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Categories: Create
app.post("/make-server-9b5ab3c4/categories", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    const users = await kv.getByPrefix("user:");
    const user = users.find((u) => u.id === token);

    if (!user || (user.role !== "admin" && user.role !== "manager")) {
      return c.json({ error: "No tienes permisos" }, 403);
    }

    const categoryData = await c.req.json();
    const categoryId = generateId("cat");
    const newCategory = {
      id: categoryId,
      ...categoryData,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`category:${categoryId}`, newCategory);
    return c.json({ category: newCategory });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Categories: Delete
app.delete("/make-server-9b5ab3c4/categories/:id", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    const users = await kv.getByPrefix("user:");
    const user = users.find((u) => u.id === token);

    if (!user || user.role !== "admin") {
      return c.json({ error: "Solo administradores" }, 403);
    }

    const id = c.req.param("id");
    await kv.del(`category:${id}`);
    return c.json({ message: "Eliminado" });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Movements: Get all
app.get("/make-server-9b5ab3c4/movements", async (c) => {
  try {
    const movements = await kv.getByPrefix("movement:");
    return c.json({ movements });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Movements: Create
app.post("/make-server-9b5ab3c4/movements", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    const users = await kv.getByPrefix("user:");
    const user = users.find((u) => u.id === token);

    if (!user) {
      return c.json({ error: "No autenticado" }, 401);
    }

    const movementData = await c.req.json();
    const product = await kv.get(`product:${movementData.productId}`);

    if (!product) {
      return c.json({ error: "Producto no encontrado" }, 404);
    }

    let newStock = product.stock || 0;
    if (movementData.type === "in") {
      newStock += movementData.quantity;
    } else {
      newStock -= movementData.quantity;
      if (newStock < 0) {
        return c.json({ error: "Stock insuficiente" }, 400);
      }
    }

    const movementId = generateId("mov");
    const newMovement = {
      id: movementId,
      productId: movementData.productId,
      productName: product.name,
      type: movementData.type,
      quantity: movementData.quantity,
      reason: movementData.reason || "",
      createdAt: new Date().toISOString(),
      createdBy: user.id,
    };

    await kv.set(`movement:${movementId}`, newMovement);
    await kv.set(`product:${product.id}`, { ...product, stock: newStock });

    return c.json({ movement: newMovement, product: { ...product, stock: newStock } });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

Deno.serve(app.fetch);
