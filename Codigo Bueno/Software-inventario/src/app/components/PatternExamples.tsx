// Componente de demostración de patrones de diseño
// Este archivo muestra ejemplos de uso de cada patrón

import {
  AuthManager,
  InventorySubject,
  LowStockObserver,
  FIFOValuationStrategy,
  ProductFactory,
  BaseProduct,
  DiscountDecorator,
  TaxDecorator,
  InventoryDataAdapter,
  ExternalSystemData,
  CommandManager,
  AddProductCommand,
} from "../services/DesignPatterns";
import { ApiService } from "../services/ApiService";

export class PatternDemonstrations {
  // 1. SINGLETON PATTERN
  static demonstrateSingleton() {
    const auth1 = AuthManager.getInstance();
    const auth2 = AuthManager.getInstance();
    console.log("Singleton:", auth1 === auth2); // true - misma instancia

    const api1 = ApiService.getInstance();
    const api2 = ApiService.getInstance();
    console.log("API Singleton:", api1 === api2); // true
  }

  // 2. OBSERVER PATTERN
  static demonstrateObserver() {
    const subject = new InventorySubject();
    const lowStockObserver = new LowStockObserver(10);

    subject.attach(lowStockObserver);

    // Simular cambio de stock
    subject.notify({
      type: "stock_update",
      productName: "Laptop Dell",
      stock: 5, // Menor al umbral
    });
  }

  // 3. STRATEGY PATTERN
  static demonstrateStrategy() {
    const products = [
      { name: "Producto A", stock: 100, price: 50 },
      { name: "Producto B", stock: 200, price: 30 },
    ];

    const fifoStrategy = new FIFOValuationStrategy();
    const fifoValue = fifoStrategy.calculate(products);
    console.log("Valoración FIFO:", fifoValue);
  }

  // 4. FACTORY PATTERN
  static demonstrateFactory() {
    const physicalProduct = ProductFactory.createProduct(
      "physical",
      "Laptop",
      "LAP-001",
      { weight: 2.5 }
    );
    console.log("Factory:", physicalProduct.getDetails());

    const digitalProduct = ProductFactory.createProduct(
      "digital",
      "Software",
      "SOFT-001",
      { downloadUrl: "https://example.com/download" }
    );
    console.log("Factory:", digitalProduct.getDetails());
  }

  // 5. DECORATOR PATTERN
  static demonstrateDecorator() {
    // Producto base
    let product = new BaseProduct("Laptop", 1000);
    console.log("Precio base:", product.getPrice()); // 1000

    // Aplicar descuento
    product = new DiscountDecorator(product, 10);
    console.log("Con 10% descuento:", product.getPrice()); // 900

    // Aplicar IVA
    product = new TaxDecorator(product, 16);
    console.log("Con IVA 16%:", product.getPrice()); // 1044

    console.log("Descripción:", product.getDescription());
  }

  // 6. ADAPTER PATTERN
  static demonstrateAdapter() {
    // Datos de sistema externo
    const externalData = new ExternalSystemData(
      "EXT-001",
      "Producto Externo",
      100,
      50.99
    );

    // Adaptamos al formato interno
    const adaptedData = new InventoryDataAdapter(externalData);

    console.log("Adapter:", {
      id: adaptedData.id,
      name: adaptedData.productName,
      qty: adaptedData.quantity,
      price: adaptedData.unitPrice,
    });
  }

  // 7. COMMAND PATTERN
  static async demonstrateCommand() {
    const api = ApiService.getInstance();
    const commandManager = new CommandManager();

    const productData = {
      name: "Producto Test",
      sku: "TEST-001",
      price: 100,
      stock: 50,
    };

    const addCommand = new AddProductCommand(productData, api);

    // Ejecutar comando
    await commandManager.executeCommand(addCommand);
    console.log("Comando ejecutado");

    // Deshacer comando
    if (commandManager.canUndo()) {
      await commandManager.undo();
      console.log("Comando deshecho");
    }
  }

  // Ejecutar todas las demostraciones
  static runAllDemonstrations() {
    console.log("=== DEMOSTRACIONES DE PATRONES DE DISEÑO ===\n");

    console.log("1. SINGLETON PATTERN");
    this.demonstrateSingleton();

    console.log("\n2. OBSERVER PATTERN");
    this.demonstrateObserver();

    console.log("\n3. STRATEGY PATTERN");
    this.demonstrateStrategy();

    console.log("\n4. FACTORY PATTERN");
    this.demonstrateFactory();

    console.log("\n5. DECORATOR PATTERN");
    this.demonstrateDecorator();

    console.log("\n6. ADAPTER PATTERN");
    this.demonstrateAdapter();

    console.log("\n7. COMMAND PATTERN (async)");
    // this.demonstrateCommand(); // Comentado porque es async

    console.log("\n=== FIN DE DEMOSTRACIONES ===");
  }
}

// Para ejecutar desde la consola del navegador:
// import { PatternDemonstrations } from './components/PatternExamples';
// PatternDemonstrations.runAllDemonstrations();
