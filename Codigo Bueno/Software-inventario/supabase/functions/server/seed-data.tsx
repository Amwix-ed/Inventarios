// Este archivo contiene código para crear datos de prueba
// Se puede ejecutar manualmente si es necesario

import * as kv from "./kv_store.tsx";

export async function seedTestAccounts() {
  // Cuentas de prueba ya creadas en Supabase Auth
  // Solo guardar metadatos adicionales si es necesario
  
  const testUsers = [
    {
      id: "admin-test-001",
      email: "admin@test.com",
      name: "Admin Usuario",
      role: "admin",
    },
    {
      id: "manager-test-002",
      email: "manager@test.com",
      name: "Gerente Usuario",
      role: "manager",
    },
    {
      id: "user-test-003",
      email: "user@test.com",
      name: "Usuario Regular",
      role: "user",
    },
  ];

  // Guardar en KV store
  for (const user of testUsers) {
    await kv.set(`user:${user.id}`, user);
  }
}

export async function seedTestCategories() {
  const categories = [
    {
      id: "cat-001",
      name: "Electrónica",
      description: "Productos electrónicos y tecnología",
      color: "#3B82F6",
      createdAt: new Date().toISOString(),
    },
    {
      id: "cat-002",
      name: "Ropa",
      description: "Ropa y accesorios",
      color: "#EC4899",
      createdAt: new Date().toISOString(),
    },
    {
      id: "cat-003",
      name: "Alimentos",
      description: "Productos alimenticios",
      color: "#10B981",
      createdAt: new Date().toISOString(),
    },
  ];

  for (const category of categories) {
    await kv.set(`category:${category.id}`, category);
  }
}

export async function seedTestProducts() {
  const products = [
    {
      id: "prod-001",
      name: "Laptop Dell XPS 15",
      sku: "LAP-001",
      description: "Laptop de alto rendimiento",
      price: 1500,
      stock: 25,
      categoryId: "cat-001",
      minStock: 5,
      productType: "physical",
      createdAt: new Date().toISOString(),
    },
    {
      id: "prod-002",
      name: "Mouse Logitech MX Master",
      sku: "MOU-002",
      description: "Mouse inalámbrico profesional",
      price: 99,
      stock: 50,
      categoryId: "cat-001",
      minStock: 10,
      productType: "physical",
      createdAt: new Date().toISOString(),
    },
    {
      id: "prod-003",
      name: "Teclado Mecánico RGB",
      sku: "KEY-003",
      description: "Teclado mecánico con iluminación RGB",
      price: 150,
      stock: 8,
      categoryId: "cat-001",
      minStock: 10,
      productType: "physical",
      createdAt: new Date().toISOString(),
    },
  ];

  for (const product of products) {
    await kv.set(`product:${product.id}`, product);
  }
}

// Para ejecutar manualmente:
// await seedTestCategories();
// await seedTestProducts();
