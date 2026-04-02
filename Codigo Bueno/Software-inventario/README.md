# 🏢 Sistema de Inventario con Patrones de Diseño

Sistema completo de gestión de inventario implementado con **React**, **TypeScript**, **Node.js/Express** y **MySQL (XAMPP)** con múltiples **patrones de diseño**.



## 🚀 INICIO RÁPIDO

### ⚡ Configuración Inicial (Solo primera vez)

**Pasos resumidos:**
1. Instala XAMPP e inicia MySQL y Apache
2. Crea base de datos `inventario_db` en phpMyAdmin
3. Ejecuta el script `/server/database.sql`
5. Instala NodeJs
4. Instala dependencias: `cd server && npm install && cd .. && npm install`

### 🎬 Inicio Diario

**Opción 1 - Scripts automáticos:**
```bash
# Windows:
iniciar-backend.bat     # Terminal 1
iniciar-frontend.bat    # Terminal 2

# Mac/Linux:
./iniciar-backend.sh    # Terminal 1
./iniciar-frontend.sh   # Terminal 2
```

**Opción 2 - Manual:**
```bash
# Terminal 1:
cd server && node server.js

# Terminal 2:
npm run dev
```

Abre: **http://localhost:5173**

---

## 📋 Guías de Configuración

### 🚀 Instalación Completa con MySQL/XAMPP

**Resumen rápido**:
1. Instalar XAMPP y activar MySQL
2. Crear base de datos ejecutando `/server/database.sql` en phpMyAdmin
3. Instalar dependencias: `cd server && npm install`
4. Iniciar servidor: `npm run dev`
5. El frontend ya está configurado para conectarse a MySQL

### 👥 Cuentas de Prueba (Pre-cargadas)

El sistema incluye tres cuentas de prueba con diferentes niveles de acceso:

```
👑 Administrador:
   Email: admin@test.com
   Password: admin123
   Permisos: Acceso total (crear, editar, eliminar)

👨‍💼 Gerente:
   Email: manager@test.com
   Password: manager123
   Permisos: Crear y editar (no puede eliminar)

👤 Usuario:
   Email: user@test.com
   Password: user123
   Permisos: Solo lectura
```

## 📋 Páginas del Sistema

### 1. 🏠 **Dashboard**
- Vista general del inventario
- Estadísticas principales (total productos, stock, valor)
- Alertas de stock bajo
- Movimientos recientes
- Información de patrones implementados

### 2. 📦 **Productos**
- Listado completo de productos
- Búsqueda por nombre o SKU
- Crear/Editar/Eliminar productos (según rol)
- Factory Pattern: Tipos de productos (Físico, Digital, Servicio)
- Indicadores visuales de stock bajo
- Asignación de categorías

### 3. 🗂️ **Categorías**
- Gestión de categorías
- Colores personalizables
- Crear/Eliminar categorías (según rol)
- Vista en tarjetas con diseño visual

### 4. 📈 **Movimientos**
- Registro de entradas y salidas de inventario
- Filtros por tipo (Todos, Entradas, Salidas)
- Historial completo con fechas
- Actualización automática de stock
- Observer Pattern: Notificaciones automáticas

### 5. 📊 **Reportes**
- **Strategy Pattern**: 3 métodos de valoración (FIFO, LIFO, Promedio)
- **Decorator Pattern**: Demo de cálculo de precios con descuentos/impuestos
- Gráfica de barras: Top 10 productos por valor
- Gráfica circular: Distribución de stock
- Exportación de reportes (simulado)

## 🎯 Patrones de Diseño Implementados

### 1. **Singleton** 🔒
**Archivos**: `AuthManager`, `ApiService`, `SupabaseClient`
- Garantiza una única instancia
- Usado en: Gestión de autenticación, cliente API, conexión DB

### 2. **Observer** 🔔
**Archivos**: `DesignPatterns.tsx`, `Dashboard.tsx`
- Notificaciones automáticas de cambios
- Usado en: Alertas de stock bajo, log de actividad

### 3. **Strategy** 📊
**Archivos**: `DesignPatterns.tsx`, `Reports.tsx`
- Diferentes algoritmos intercambiables
- Usado en: Valoración de inventario (FIFO/LIFO/Promedio)

### 4. **Factory** 🏭
**Archivos**: `DesignPatterns.tsx`, `Products.tsx`
- Creación de objetos sin especificar clase exacta
- Usado en: Tipos de productos (Físico/Digital/Servicio)

### 5. **Decorator** 🎁
**Archivos**: `DesignPatterns.tsx`, `Reports.tsx`
- Agregar funcionalidades dinámicamente
- Usado en: Descuentos, impuestos, costos de envío

### 6. **Adapter** 🔌
**Archivos**: `DesignPatterns.tsx`
- Compatibilidad entre interfaces diferentes
- Usado en: Integración con sistemas externos

### 7. **Command** ⚡
**Archivos**: `DesignPatterns.tsx`
- Encapsular operaciones como objetos
- Usado en: Deshacer/Rehacer operaciones

### 8. **Repository** 💾
**Archivos**: `server/index.tsx`, `DesignPatterns.tsx`
- Abstracción de acceso a datos
- Usado en: CRUD de productos, categorías, movimientos

### 9. **Facade** 🎭
**Archivos**: `DesignPatterns.tsx`
- Simplificar operaciones complejas
- Usado en: Flujos de negocio completos

## 🏗️ Arquitectura del Sistema

```
┌─────────────────────────────────────────┐
│           FRONTEND (React)              │
│  - Components (UI)                      │
│  - Services (Business Logic)            │
│  - Design Patterns Implementation       │
└──────────────┬──────────────────────────┘
               │ REST API
               │
┌──────────────▼──────────────────────────┐
│        SERVER (Node.js/Express)         │
│  - Authentication Middleware            │
│  - Repository Pattern                   │
│  - Business Logic                       │
└──────────────┬──────────────────────────┘
               │ MySQL Client
               │
┌──────────────▼──────────────────────────┐
│      DATABASE (MySQL)                   │
│  - Tables (Productos, Categorías, Movimientos)                 │
│  - MySQL Auth                        │
└─────────────────────────────────────────┘
```

## 📁 Estructura de Archivos

```
/src/app/
├── services/
│   ├── DesignPatterns.tsx    ← Implementación de patrones
│   └── ApiService.tsx         ← Cliente API (Singleton)
├── components/
│   ├── Root.tsx               ← Layout principal
│   ├── Login.tsx              ← Autenticación
│   ├── Layout.tsx             ← Navegación
│   ├── Dashboard.tsx          ← Dashboard con Observer
│   ├── Products.tsx           ← CRUD productos + Factory
│   ├── Categories.tsx         ← CRUD categorías
│   ├── Movements.tsx          ← Registro de movimientos
│   ├── Reports.tsx            ← Reportes + Strategy + Decorator
│   └── NotFound.tsx           ← Página 404
├── routes.tsx                 ← Configuración de rutas
└── App.tsx                    ← Punto de entrada

/supabase/functions/server/
├── index.tsx                  ← Backend API
├── kv_store.tsx              ← Utilidades de base de datos
└── seed-data.tsx             ← Datos de prueba

/PATRONES_DE_DISEÑO.md        ← Documentación detallada
```

## 🔐 Sistema de Roles y Permisos

| Acción | Admin | Manager | User |
|--------|-------|---------|------|
| Ver productos | ✅ | ✅ | ✅ |
| Crear productos | ✅ | ✅ | ❌ |
| Editar productos | ✅ | ✅ | ❌ |
| Eliminar productos | ✅ | ❌ | ❌ |
| Ver categorías | ✅ | ✅ | ✅ |
| Crear categorías | ✅ | ✅ | ❌ |
| Eliminar categorías | ✅ | ❌ | ❌ |
| Ver movimientos | ✅ | ✅ | ✅ |
| Crear movimientos | ✅ | ✅ | ✅ |
| Ver reportes | ✅ | ✅ | ✅ |

## 🛠️ Tecnologías

### Frontend
- **React** 18.3 - Framework UI
- **TypeScript** - Type safety
- **React Router** 7 - Navegación
- **Tailwind CSS** 4 - Estilos
- **Recharts** - Gráficas
- **Lucide React** - Iconos
- **Sonner** - Notificaciones

### Backend
- **Node.js** - Runtime
- **Express** - Framework web
- **MySQL** - Base de datos

### Base de Datos
- **MySQL** (XAMPP)
- **MySQL Auth** - Autenticación


**¡Disfruta explorando el sistema de inventario!** 🎉