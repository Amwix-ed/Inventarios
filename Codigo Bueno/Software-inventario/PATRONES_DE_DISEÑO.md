# 🎨 Sistema de Inventario - Patrones de Diseño Implementados

## 📋 Descripción General

Este sistema de inventario es una aplicación completa que implementa múltiples patrones de diseño, arquitectura de tres capas (Frontend → Server → Database), sistema de roles y autenticación, y funcionalidad CRUD completa.

---

## 🏗️ Arquitectura

```
Frontend (React + TypeScript)
    ↓ API REST
Server (Hono + Deno Edge Functions)
    ↓ Supabase Client
Database (PostgreSQL - Supabase KV Store)
```

---

## 🎯 Patrones de Diseño Implementados

### 1. **SINGLETON** ✅

**Ubicación**: 
- `/src/app/services/DesignPatterns.tsx` - `AuthManager`
- `/src/app/services/ApiService.tsx` - `ApiService`
- `/supabase/functions/server/index.tsx` - `SupabaseClient`

**Propósito**: Garantizar una única instancia de gestores críticos.

**Implementación**:
```typescript
export class AuthManager {
  private static instance: AuthManager;
  
  private constructor() { /* ... */ }
  
  static getInstance(): AuthManager {
    if (!AuthManager.instance) {
      AuthManager.instance = new AuthManager();
    }
    return AuthManager.instance;
  }
}
```

**Uso en el sistema**:
- `AuthManager`: Gestión centralizada de autenticación y tokens
- `ApiService`: Cliente API único para todas las peticiones
- `SupabaseClient`: Conexión única a la base de datos

---

### 2. **OBSERVER** 🔔

**Ubicación**: `/src/app/services/DesignPatterns.tsx`

**Propósito**: Notificar automáticamente cambios en el inventario.

**Implementación**:
```typescript
export class InventorySubject {
  private observers: Observer[] = [];
  
  attach(observer: Observer): void { /* ... */ }
  notify(data: any): void { /* ... */ }
}

export class LowStockObserver implements Observer {
  update(data: any): void {
    if (data.stock < this.threshold) {
      console.warn(`⚠️ Stock bajo para ${data.productName}`);
    }
  }
}
```

**Uso en el sistema**:
- Alertas automáticas de stock bajo
- Log de actividad en tiempo real
- Notificaciones de cambios en productos

---

### 3. **STRATEGY** 📊

**Ubicación**: `/src/app/services/DesignPatterns.tsx` + `/src/app/components/Reports.tsx`

**Propósito**: Diferentes métodos de valoración de inventario.

**Implementación**:
```typescript
export interface ValuationStrategy {
  calculate(products: any[]): number;
}

export class FIFOValuationStrategy implements ValuationStrategy {
  calculate(products: any[]): number { /* ... */ }
}

export class LIFOValuationStrategy implements ValuationStrategy {
  calculate(products: any[]): number { /* ... */ }
}

export class WeightedAverageStrategy implements ValuationStrategy {
  calculate(products: any[]): number { /* ... */ }
}
```

**Uso en el sistema**:
- **FIFO**: First In First Out (valoración estándar)
- **LIFO**: Last In First Out (con ajuste del 5%)
- **Promedio Ponderado**: Cálculo basado en promedio

Visible en la página de **Reportes** con selector de estrategia.

---

### 4. **FACTORY** 🏭

**Ubicación**: `/src/app/services/DesignPatterns.tsx` + `/src/app/components/Products.tsx`

**Propósito**: Crear diferentes tipos de productos sin acoplar el código.

**Implementación**:
```typescript
export class ProductFactory {
  static createProduct(type: string, name: string, sku: string): Product {
    switch (type) {
      case "physical":
        return new PhysicalProduct(name, sku);
      case "digital":
        return new DigitalProduct(name, sku);
      case "service":
        return new ServiceProduct(name, sku);
    }
  }
}
```

**Uso en el sistema**:
- Creación de productos físicos (con peso)
- Creación de productos digitales (con URL de descarga)
- Creación de servicios (con duración)

Selector de tipo en el formulario de creación de productos.

---

### 5. **DECORATOR** 🎁

**Ubicación**: `/src/app/services/DesignPatterns.tsx` + `/src/app/components/Reports.tsx`

**Propósito**: Agregar funcionalidades dinámicamente a productos.

**Implementación**:
```typescript
export class BaseProduct implements ProductComponent {
  getPrice(): number { return this.basePrice; }
}

export class DiscountDecorator implements ProductComponent {
  getPrice(): number {
    return this.product.getPrice() * (1 - this.discount / 100);
  }
}

export class TaxDecorator implements ProductComponent {
  getPrice(): number {
    return this.product.getPrice() * (1 + this.tax / 100);
  }
}
```

**Uso en el sistema**:
- Aplicar descuentos
- Agregar impuestos (IVA)
- Calcular costos de envío

Demostración visible en la página de **Reportes**.

---

### 6. **ADAPTER** 🔌

**Ubicación**: `/src/app/services/DesignPatterns.tsx`

**Propósito**: Adaptar formatos de datos externos al formato interno.

**Implementación**:
```typescript
export class InventoryDataAdapter implements InventoryData {
  constructor(externalData: ExternalSystemData) {
    this.id = externalData.itemId;
    this.productName = externalData.itemDescription;
    this.quantity = externalData.qty;
    this.unitPrice = externalData.cost;
  }
}
```

**Uso en el sistema**:
- Importación de datos de sistemas externos
- Transformación de formatos diferentes
- Integración con APIs de terceros

---

### 7. **REPOSITORY** 💾

**Ubicación**: 
- `/supabase/functions/server/index.tsx` - Backend (ProductRepository, CategoryRepository, MovementRepository)
- `/src/app/services/DesignPatterns.tsx` - Frontend (LocalStorageRepository)

**Propósito**: Centralizar y abstraer el acceso a datos.

**Implementación Backend**:
```typescript
class ProductRepository {
  async create(product: any) { /* ... */ }
  async getAll() { /* ... */ }
  async getById(id: string) { /* ... */ }
  async update(id: string, updates: any) { /* ... */ }
  async delete(id: string) { /* ... */ }
}
```

**Uso en el sistema**:
- Abstracción de operaciones CRUD
- Independencia de la capa de datos
- Facilita testing y mantenimiento

---

### 8. **COMMAND** ⚡

**Ubicación**: `/src/app/services/DesignPatterns.tsx`

**Propósito**: Encapsular operaciones para permitir deshacer/rehacer.

**Implementación**:
```typescript
export interface Command {
  execute(): Promise<void>;
  undo(): Promise<void>;
}

export class CommandManager {
  async executeCommand(command: Command) { /* ... */ }
  async undo() { /* ... */ }
  async redo() { /* ... */ }
}
```

**Uso en el sistema**:
- Deshacer creación de productos
- Deshacer actualizaciones de stock
- Historial de operaciones

---

### 9. **FACADE** 🎭

**Ubicación**: `/src/app/services/DesignPatterns.tsx`

**Propósito**: Simplificar operaciones complejas en una interfaz simple.

**Implementación**:
```typescript
export class InventoryFacade {
  async addProductWithMovement(productData, initialStock, reason) {
    // 1. Crear producto
    // 2. Registrar movimiento inicial
    // 3. Notificar observadores
  }
  
  async transferStock(fromProductId, toProductId, quantity) {
    // 1. Reducir stock origen
    // 2. Aumentar stock destino
    // 3. Notificar transferencia
  }
}
```

**Uso en el sistema**:
- Operaciones complejas simplificadas
- Flujos de negocio completos en un método
- Reduce acoplamiento del código cliente

---

## 👥 Sistema de Roles

### Roles Implementados:

1. **Admin** (Administrador)
   - ✅ Acceso total al sistema
   - ✅ Crear, editar y **eliminar** productos
   - ✅ Crear y **eliminar** categorías
   - ✅ Gestionar movimientos
   - ✅ Ver reportes

2. **Manager** (Gerente)
   - ✅ Crear y editar productos
   - ✅ Crear categorías
   - ✅ Gestionar movimientos
   - ✅ Ver reportes
   - ❌ No puede eliminar

3. **User** (Usuario)
   - ✅ Ver productos
   - ✅ Ver categorías
   - ✅ Ver movimientos
   - ✅ Ver reportes
   - ❌ No puede crear ni editar

---

## 🔐 Autenticación

**Sistema**: Supabase Auth
**Características**:
- Registro de usuarios con roles
- Login con email/password
- Tokens JWT
- Sesiones persistentes
- Middleware de autenticación en el servidor

**Cuentas de Prueba**:
```
Admin:
  Email: admin@test.com
  Password: admin123

Manager:
  Email: manager@test.com
  Password: manager123

User:
  Email: user@test.com
  Password: user123
```

---

## 🗄️ Base de Datos

**Sistema**: Supabase PostgreSQL (KV Store)

**Estructura de Datos**:
- `user:{id}` - Información de usuarios
- `product:{id}` - Productos del inventario
- `category:{id}` - Categorías
- `movement:{id}` - Movimientos de entrada/salida

**Conexión**: 
- Frontend → API REST
- Server → Supabase Client (Service Role)
- Base de datos → PostgreSQL

---

## 📊 Funcionalidades CRUD

### Productos
- ✅ Crear (Create)
- ✅ Leer/Listar (Read)
- ✅ Actualizar (Update)
- ✅ Eliminar (Delete)

### Categorías
- ✅ Crear
- ✅ Listar
- ✅ Eliminar

### Movimientos
- ✅ Crear (Entradas/Salidas)
- ✅ Listar
- ✅ Filtrar por tipo
- ✅ Historial por producto

### Reportes
- ✅ Valoración de inventario (Strategy)
- ✅ Gráficas de valor por producto
- ✅ Distribución de stock (Pie Chart)
- ✅ Cálculo de precios con decoradores

---

## 🚀 Tecnologías Utilizadas

**Frontend**:
- React 18.3
- TypeScript
- React Router 7
- Tailwind CSS 4
- Recharts (gráficas)
- Lucide React (iconos)
- Sonner (notificaciones)

**Backend**:
- Deno
- Hono (framework web)
- Supabase Edge Functions
- Supabase Auth

**Base de Datos**:
- PostgreSQL (Supabase)
- Key-Value Store

---

## 📱 Páginas del Sistema

1. **Login** (`/`) - Autenticación y registro
2. **Dashboard** (`/dashboard`) - Resumen y estadísticas
3. **Productos** (`/products`) - Gestión de productos
4. **Categorías** (`/categories`) - Gestión de categorías
5. **Movimientos** (`/movements`) - Registro de entradas/salidas
6. **Reportes** (`/reports`) - Análisis y gráficas

---

## 🎯 Características Destacadas

✅ **Arquitectura de 3 capas** (Frontend → Server → Database)
✅ **8+ Patrones de diseño** implementados
✅ **Sistema de roles y permisos**
✅ **Autenticación segura** con JWT
✅ **CRUD completo** en todas las entidades
✅ **Notificaciones en tiempo real** (Observer)
✅ **Múltiples estrategias de valoración** (Strategy)
✅ **Decoradores para cálculos de precios**
✅ **Factory para tipos de productos**
✅ **Repository para abstracción de datos**
✅ **Gráficas interactivas** (Recharts)
✅ **Diseño responsive** con Tailwind CSS
✅ **TypeScript** para type safety

---

## 🔧 Cómo Usar

1. **Iniciar sesión**: Usa las cuentas de prueba o crea una nueva
2. **Crear categorías**: Ve a Categorías y crea algunas
3. **Agregar productos**: En Productos, crea productos asignándoles categorías
4. **Registrar movimientos**: En Movimientos, registra entradas/salidas
5. **Ver reportes**: En Reportes, analiza el inventario con diferentes estrategias

---

## 📚 Aprendizajes

Este proyecto demuestra:
- Implementación práctica de patrones de diseño
- Arquitectura escalable y mantenible
- Separación de responsabilidades
- Código limpio y documentado
- Principios SOLID
- Seguridad con roles y autenticación

---

## 👨‍💻 Estructura de Archivos Clave

```
/src/app/
  ├── services/
  │   ├── DesignPatterns.tsx  ← Todos los patrones de diseño
  │   └── ApiService.tsx       ← Singleton para API
  ├── components/
  │   ├── Dashboard.tsx        ← Observer Pattern en acción
  │   ├── Products.tsx         ← Factory Pattern
  │   ├── Reports.tsx          ← Strategy & Decorator
  │   └── ...
  └── routes.tsx               ← Configuración de rutas

/supabase/functions/server/
  └── index.tsx                ← Backend con Repository Pattern
```

---

## 🎓 Conclusión

Este sistema de inventario es un ejemplo completo de cómo implementar patrones de diseño de manera práctica en una aplicación real, combinando:
- **Teoría** (patrones de diseño)
- **Práctica** (implementación funcional)
- **Arquitectura** (separación de capas)
- **Seguridad** (autenticación y roles)
- **UI/UX** (interfaz moderna y responsive)

¡Perfecto para aprender y demostrar conocimientos de arquitectura de software!
