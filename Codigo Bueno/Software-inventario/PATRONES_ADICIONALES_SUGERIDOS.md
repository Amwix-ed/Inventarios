# 🎨 Patrones de Diseño Adicionales - Sugerencias de Implementación

Este documento describe patrones de diseño adicionales que puedes implementar en el sistema para mejorar la arquitectura y funcionalidad.

---

## 📋 Patrones Ya Implementados ✅

1. ✅ **Singleton** - AuthManager, ApiService
2. ✅ **Observer** - Notificaciones de inventario
3. ✅ **Strategy** - Valoración FIFO/LIFO/Promedio
4. ✅ **Factory** - Creación de tipos de productos
5. ✅ **Decorator** - Descuentos, impuestos, envío
6. ✅ **Adapter** - Integración de datos externos
7. ✅ **Repository** - Abstracción de acceso a datos
8. ✅ **Command** - Deshacer/Rehacer operaciones
9. ✅ **Facade** - Simplificación de operaciones complejas

---

## 🚀 Patrones Adicionales Sugeridos

### 1. **BUILDER** 🔨

**Propósito**: Construir objetos complejos paso a paso.

**Caso de uso**: Crear productos complejos con múltiples atributos opcionales.

**Implementación sugerida**:

```typescript
// Builder Pattern para construcción de productos
export class ProductBuilder {
  private product: any = {};

  setName(name: string): ProductBuilder {
    this.product.name = name;
    return this;
  }

  setSKU(sku: string): ProductBuilder {
    this.product.sku = sku;
    return this;
  }

  setPrice(price: number): ProductBuilder {
    this.product.price = price;
    return this;
  }

  setStock(stock: number): ProductBuilder {
    this.product.stock = stock;
    return this;
  }

  setCategory(categoryId: string): ProductBuilder {
    this.product.categoryId = categoryId;
    return this;
  }

  addMetadata(key: string, value: any): ProductBuilder {
    if (!this.product.metadata) {
      this.product.metadata = {};
    }
    this.product.metadata[key] = value;
    return this;
  }

  build(): any {
    // Validar campos requeridos
    if (!this.product.name || !this.product.sku) {
      throw new Error("Nombre y SKU son requeridos");
    }
    return { ...this.product };
  }
}

// Uso:
const product = new ProductBuilder()
  .setName("Laptop Dell")
  .setSKU("LAP-001")
  .setPrice(1500)
  .setStock(10)
  .setCategory("cat-001")
  .addMetadata("warranty", "2 years")
  .addMetadata("brand", "Dell")
  .build();
```

**Beneficios**:
- Construcción fluida de objetos
- Validación centralizada
- Código más legible

---

### 2. **PROTOTYPE** 📋

**Propósito**: Clonar objetos existentes en lugar de crearlos desde cero.

**Caso de uso**: Duplicar productos similares con pequeñas modificaciones.

**Implementación sugerida**:

```typescript
// Prototype Pattern para clonar productos
export interface Cloneable<T> {
  clone(): T;
}

export class ProductPrototype implements Cloneable<ProductPrototype> {
  constructor(
    public name: string,
    public sku: string,
    public price: number,
    public categoryId: string,
    public stock: number = 0
  ) {}

  clone(): ProductPrototype {
    return new ProductPrototype(
      this.name + " (Copia)",
      this.sku + "-COPY",
      this.price,
      this.categoryId,
      0 // Stock inicial en 0 para copias
    );
  }

  cloneWithModifications(modifications: Partial<ProductPrototype>): ProductPrototype {
    const cloned = this.clone();
    return Object.assign(cloned, modifications);
  }
}

// Uso:
const originalProduct = new ProductPrototype(
  "Laptop Dell XPS 15",
  "LAP-001",
  1500,
  "cat-001",
  10
);

// Clonar producto
const newProduct = originalProduct.clone();

// Clonar con modificaciones
const variant = originalProduct.cloneWithModifications({
  name: "Laptop Dell XPS 15 - Versión Pro",
  sku: "LAP-001-PRO",
  price: 2000,
});
```

**Beneficios**:
- Creación rápida de variantes
- Reduce código duplicado
- Facilita testing

---

### 3. **CHAIN OF RESPONSIBILITY** ⛓️

**Propósito**: Procesar solicitudes a través de una cadena de manejadores.

**Caso de uso**: Validación y procesamiento de pedidos con múltiples reglas.

**Implementación sugerida**:

```typescript
// Chain of Responsibility para validación de movimientos
export interface MovementHandler {
  setNext(handler: MovementHandler): MovementHandler;
  handle(movement: any): boolean;
}

export abstract class AbstractMovementHandler implements MovementHandler {
  private nextHandler?: MovementHandler;

  setNext(handler: MovementHandler): MovementHandler {
    this.nextHandler = handler;
    return handler;
  }

  handle(movement: any): boolean {
    if (this.canHandle(movement)) {
      return this.process(movement);
    }
    
    if (this.nextHandler) {
      return this.nextHandler.handle(movement);
    }
    
    return false;
  }

  abstract canHandle(movement: any): boolean;
  abstract process(movement: any): boolean;
}

// Handler para validar stock suficiente
export class StockValidator extends AbstractMovementHandler {
  canHandle(movement: any): boolean {
    return movement.type === "out";
  }

  process(movement: any): boolean {
    // Validar que hay stock suficiente
    const product = getProduct(movement.productId);
    if (product.stock < movement.quantity) {
      throw new Error("Stock insuficiente");
    }
    return true;
  }
}

// Handler para validar cantidad positiva
export class QuantityValidator extends AbstractMovementHandler {
  canHandle(movement: any): boolean {
    return true; // Aplica a todos
  }

  process(movement: any): boolean {
    if (movement.quantity <= 0) {
      throw new Error("La cantidad debe ser mayor a 0");
    }
    return true;
  }
}

// Handler para autorización
export class AuthorizationHandler extends AbstractMovementHandler {
  constructor(private userRole: string) {
    super();
  }

  canHandle(movement: any): boolean {
    return movement.quantity > 100; // Solo para cantidades grandes
  }

  process(movement: any): boolean {
    if (this.userRole !== "admin") {
      throw new Error("Solo administradores pueden mover más de 100 unidades");
    }
    return true;
  }
}

// Uso:
const validator = new QuantityValidator();
validator
  .setNext(new StockValidator())
  .setNext(new AuthorizationHandler(currentUser.role));

if (validator.handle(movementData)) {
  // Procesar movimiento
}
```

**Beneficios**:
- Validaciones desacopladas
- Fácil agregar nuevas reglas
- Flujo flexible

---

### 4. **MEDIATOR** 🤝

**Propósito**: Reducir acoplamiento entre componentes mediante un mediador central.

**Caso de uso**: Comunicación entre Dashboard, Productos y Movimientos.

**Implementación sugerida**:

```typescript
// Mediator Pattern para comunicación entre componentes
export interface Mediator {
  notify(sender: string, event: string, data?: any): void;
}

export class InventoryMediator implements Mediator {
  private components: Map<string, any> = new Map();

  register(componentName: string, component: any): void {
    this.components.set(componentName, component);
  }

  notify(sender: string, event: string, data?: any): void {
    console.log(`[Mediator] ${sender} -> ${event}`, data);

    switch (event) {
      case "PRODUCT_CREATED":
        this.components.get("Dashboard")?.updateStats();
        this.components.get("Reports")?.refreshData();
        break;

      case "MOVEMENT_CREATED":
        this.components.get("Products")?.refreshProduct(data.productId);
        this.components.get("Dashboard")?.updateStats();
        this.components.get("Reports")?.refreshData();
        break;

      case "STOCK_LOW":
        this.components.get("Dashboard")?.showAlert(data);
        break;
    }
  }
}

// Uso en componentes:
const mediator = new InventoryMediator();

// En Dashboard
class Dashboard {
  constructor(private mediator: Mediator) {
    this.mediator.register("Dashboard", this);
  }

  updateStats() {
    // Actualizar estadísticas
  }
}

// En Products
class Products {
  createProduct(product: any) {
    // Crear producto...
    this.mediator.notify("Products", "PRODUCT_CREATED", product);
  }
}
```

**Beneficios**:
- Reduce dependencias directas
- Centraliza lógica de comunicación
- Facilita mantenimiento

---

### 5. **TEMPLATE METHOD** 📝

**Propósito**: Definir el esqueleto de un algoritmo, permitiendo que las subclases redefinan pasos.

**Caso de uso**: Proceso de exportación de reportes en diferentes formatos.

**Implementación sugerida**:

```typescript
// Template Method para exportación de reportes
export abstract class ReportExporter {
  // Template method
  export(data: any[]): string {
    const header = this.generateHeader();
    const content = this.generateContent(data);
    const footer = this.generateFooter();
    return this.combine(header, content, footer);
  }

  abstract generateHeader(): string;
  abstract generateContent(data: any[]): string;
  abstract generateFooter(): string;
  abstract combine(header: string, content: string, footer: string): string;
}

export class CSVReportExporter extends ReportExporter {
  generateHeader(): string {
    return "ID,Nombre,Stock,Precio,Total\n";
  }

  generateContent(data: any[]): string {
    return data
      .map(
        (item) =>
          `${item.id},${item.name},${item.stock},${item.price},${item.stock * item.price}`
      )
      .join("\n");
  }

  generateFooter(): string {
    return "\nGenerado: " + new Date().toISOString();
  }

  combine(header: string, content: string, footer: string): string {
    return header + content + footer;
  }
}

export class PDFReportExporter extends ReportExporter {
  generateHeader(): string {
    return "<h1>Reporte de Inventario</h1>";
  }

  generateContent(data: any[]): string {
    return "<table>" + 
      data.map(item => `<tr><td>${item.name}</td><td>${item.stock}</td></tr>`).join("") +
      "</table>";
  }

  generateFooter(): string {
    return `<p>Generado: ${new Date().toLocaleDateString()}</p>`;
  }

  combine(header: string, content: string, footer: string): string {
    return `<html><body>${header}${content}${footer}</body></html>`;
  }
}

// Uso:
const csvExporter = new CSVReportExporter();
const csvReport = csvExporter.export(products);

const pdfExporter = new PDFReportExporter();
const pdfReport = pdfExporter.export(products);
```

**Beneficios**:
- Reutilización de código
- Estructura consistente
- Fácil agregar nuevos formatos

---

### 6. **STATE** 🔄

**Propósito**: Cambiar comportamiento de un objeto cuando su estado interno cambia.

**Caso de uso**: Estados de pedidos (Pendiente, En Proceso, Completado, Cancelado).

**Implementación sugerida**:

```typescript
// State Pattern para gestión de estados de pedidos
export interface OrderState {
  process(order: Order): void;
  cancel(order: Order): void;
  complete(order: Order): void;
}

export class Order {
  private state: OrderState;
  
  constructor(
    public id: string,
    public items: any[]
  ) {
    this.state = new PendingState();
  }

  setState(state: OrderState) {
    this.state = state;
  }

  process() {
    this.state.process(this);
  }

  cancel() {
    this.state.cancel(this);
  }

  complete() {
    this.state.complete(this);
  }
}

export class PendingState implements OrderState {
  process(order: Order): void {
    console.log("Procesando pedido...");
    order.setState(new ProcessingState());
  }

  cancel(order: Order): void {
    console.log("Cancelando pedido...");
    order.setState(new CancelledState());
  }

  complete(order: Order): void {
    throw new Error("No se puede completar un pedido pendiente");
  }
}

export class ProcessingState implements OrderState {
  process(order: Order): void {
    throw new Error("El pedido ya está en proceso");
  }

  cancel(order: Order): void {
    console.log("Cancelando pedido en proceso...");
    order.setState(new CancelledState());
  }

  complete(order: Order): void {
    console.log("Completando pedido...");
    order.setState(new CompletedState());
  }
}

export class CompletedState implements OrderState {
  process(order: Order): void {
    throw new Error("El pedido ya está completado");
  }

  cancel(order: Order): void {
    throw new Error("No se puede cancelar un pedido completado");
  }

  complete(order: Order): void {
    throw new Error("El pedido ya está completado");
  }
}

export class CancelledState implements OrderState {
  process(order: Order): void {
    throw new Error("No se puede procesar un pedido cancelado");
  }

  cancel(order: Order): void {
    throw new Error("El pedido ya está cancelado");
  }

  complete(order: Order): void {
    throw new Error("No se puede completar un pedido cancelado");
  }
}

// Uso:
const order = new Order("ORD-001", [{ productId: "prod-001", quantity: 5 }]);
order.process(); // Pendiente -> Procesando
order.complete(); // Procesando -> Completado
```

**Beneficios**:
- Lógica de estado encapsulada
- Transiciones claras
- Fácil agregar nuevos estados

---

### 7. **PROXY** 🛡️

**Propósito**: Controlar acceso a un objeto a través de un intermediario.

**Caso de uso**: Cache de datos de API, logging, control de acceso.

**Implementación sugerida**:

```typescript
// Proxy Pattern para cache de API
export interface DataService {
  getProducts(): Promise<any[]>;
  getCategories(): Promise<any[]>;
}

export class RealDataService implements DataService {
  async getProducts(): Promise<any[]> {
    console.log("Fetching products from API...");
    const response = await fetch("/api/products");
    return response.json();
  }

  async getCategories(): Promise<any[]> {
    console.log("Fetching categories from API...");
    const response = await fetch("/api/categories");
    return response.json();
  }
}

export class CachedDataServiceProxy implements DataService {
  private realService: RealDataService;
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheDuration = 5 * 60 * 1000; // 5 minutos

  constructor() {
    this.realService = new RealDataService();
  }

  async getProducts(): Promise<any[]> {
    return this.getCachedData("products", () => this.realService.getProducts());
  }

  async getCategories(): Promise<any[]> {
    return this.getCachedData("categories", () => this.realService.getCategories());
  }

  private async getCachedData(
    key: string,
    fetcher: () => Promise<any>
  ): Promise<any> {
    const cached = this.cache.get(key);
    const now = Date.now();

    if (cached && now - cached.timestamp < this.cacheDuration) {
      console.log(`Using cached ${key}`);
      return cached.data;
    }

    console.log(`Fetching fresh ${key}`);
    const data = await fetcher();
    this.cache.set(key, { data, timestamp: now });
    return data;
  }

  clearCache(key?: string) {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
  }
}

// Uso:
const dataService = new CachedDataServiceProxy();
const products1 = await dataService.getProducts(); // Fetch desde API
const products2 = await dataService.getProducts(); // Desde cache
```

**Beneficios**:
- Mejora rendimiento con cache
- Control de acceso centralizado
- Logging transparente

---

### 8. **FLYWEIGHT** 🪶

**Propósito**: Compartir objetos para reducir uso de memoria.

**Caso de uso**: Compartir metadatos comunes entre productos.

**Implementación sugerida**:

```typescript
// Flyweight Pattern para compartir metadatos
export class ProductMetadata {
  constructor(
    public brand: string,
    public country: string,
    public warranty: string
  ) {}
}

export class MetadataFactory {
  private metadata: Map<string, ProductMetadata> = new Map();

  getMetadata(brand: string, country: string, warranty: string): ProductMetadata {
    const key = `${brand}-${country}-${warranty}`;
    
    if (!this.metadata.has(key)) {
      console.log(`Creating new metadata for ${key}`);
      this.metadata.set(key, new ProductMetadata(brand, country, warranty));
    } else {
      console.log(`Reusing metadata for ${key}`);
    }
    
    return this.metadata.get(key)!;
  }

  getMetadataCount(): number {
    return this.metadata.size;
  }
}

// Uso:
const factory = new MetadataFactory();

const laptop1Meta = factory.getMetadata("Dell", "USA", "2 years");
const laptop2Meta = factory.getMetadata("Dell", "USA", "2 years"); // Reutiliza
const laptop3Meta = factory.getMetadata("HP", "China", "1 year"); // Nueva

console.log(laptop1Meta === laptop2Meta); // true (mismo objeto)
console.log(factory.getMetadataCount()); // 2 (solo 2 objetos en memoria)
```

**Beneficios**:
- Reduce uso de memoria
- Mejora rendimiento
- Útil para grandes cantidades de datos similares

---

## 🎯 Patrones Arquitectónicos Adicionales

### 9. **MVC (Model-View-Controller)** 🏛️

Ya implementado parcialmente con:
- **Model**: Datos en backend (productos, categorías)
- **View**: Componentes React (UI)
- **Controller**: ApiService, componentes con lógica

### 10. **MVVM (Model-View-ViewModel)** 📱

Implementado con React hooks:
- **Model**: Datos de API
- **View**: JSX/componentes
- **ViewModel**: useState, useEffect

---

## 📊 Prioridad de Implementación

| Patrón | Utilidad | Dificultad | Prioridad |
|--------|----------|------------|-----------|
| Builder | ⭐⭐⭐⭐ | Media | Alta |
| Prototype | ⭐⭐⭐ | Baja | Media |
| Chain of Responsibility | ⭐⭐⭐⭐ | Media | Alta |
| Mediator | ⭐⭐⭐ | Alta | Media |
| Template Method | ⭐⭐⭐⭐ | Media | Alta |
| State | ⭐⭐⭐⭐⭐ | Media | Muy Alta |
| Proxy | ⭐⭐⭐⭐ | Media | Alta |
| Flyweight | ⭐⭐ | Baja | Baja |

---

## 🚀 Cómo Implementar

1. **Elige un patrón** de la lista según tu necesidad
2. **Crea un archivo** en `/src/app/services/` (ej: `BuilderPatterns.tsx`)
3. **Implementa el patrón** siguiendo los ejemplos
4. **Integra en componentes** existentes
5. **Documenta** en README y PATRONES_DE_DISEÑO.md
6. **Prueba** la funcionalidad

---

## 📚 Recursos de Aprendizaje

- [Refactoring Guru - Design Patterns](https://refactoring.guru/design-patterns)
- [TypeScript Design Patterns](https://github.com/torokmark/design_patterns_in_typescript)
- [Patterns.dev](https://www.patterns.dev/)

---

¡Explora e implementa estos patrones para llevar tu sistema al siguiente nivel! 🎉
