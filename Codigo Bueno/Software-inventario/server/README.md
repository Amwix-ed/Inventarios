# 🚀 Servidor Backend - Sistema de Inventario

## 📋 Configuración para MySQL XAMPP

Este servidor backend está configurado para conectarse a **MySQL XAMPP**.

---

## ⚡ INICIO RÁPIDO

### 1. Asegúrate de que XAMPP esté corriendo
```
XAMPP Control Panel → MySQL [Running] ✅
```

### 2. Crea la base de datos (solo primera vez)
```
1. Abre: http://localhost/phpmyadmin
2. Clic en "Nueva"
3. Nombre: inventario_db
4. Clic en "Crear"
5. Ejecuta el script database.sql (copia todo y pega en la pestaña SQL)
```

### 3. Instala dependencias (solo primera vez)
```bash
npm install
```

### 4. Inicia el servidor
```bash
node server.js
```

**Debes ver:**
```
✅ Conectado a MySQL exitosamente
🚀 Servidor corriendo en http://localhost:3001
```

**NO CIERRES ESTA TERMINAL**

### 5. Verifica que funciona
Abre en navegador:
```
http://localhost:3001/api/health
```

Debe mostrar:
```json
{"status":"ok","database":"connected","users":3}
```

---

## 🔧 Configuración

El archivo `.env` contiene la configuración de conexión:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=inventario_db
PORT=3001
```

Esta es la configuración por defecto de XAMPP. **No necesitas cambiar nada.**

---

## 📊 Scripts Disponibles

```bash
# Iniciar servidor
node server.js

# Probar conexión a base de datos
node test-connection.js

# Verificar que el servidor responde
node check-server.js
```

---

## 🗄️ Base de Datos

**Script SQL:** `database.sql`

**Tablas creadas:**
- `users` - Usuarios del sistema (3 usuarios de prueba)
- `categories` - Categorías de productos (4 categorías)
- `products` - Productos del inventario (5 productos)
- `movements` - Movimientos de entrada/salida

**Usuarios de prueba:**
- admin@test.com / admin123 (Administrador)
- manager@test.com / manager123 (Gerente)
- user@test.com / user123 (Usuario)

---

## 🔌 API Endpoints

### Autenticación
- `POST /api/auth/signup` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Obtener usuario actual

### Productos
- `GET /api/products` - Listar productos
- `GET /api/products/:id` - Obtener producto
- `POST /api/products` - Crear producto
- `PUT /api/products/:id` - Actualizar producto
- `DELETE /api/products/:id` - Eliminar producto

### Categorías
- `GET /api/categories` - Listar categorías
- `POST /api/categories` - Crear categoría
- `DELETE /api/categories/:id` - Eliminar categoría

### Movimientos
- `GET /api/movements` - Listar movimientos
- `GET /api/movements/product/:productId` - Movimientos por producto
- `POST /api/movements` - Crear movimiento

### Reportes
- `GET /api/reports/inventory-value` - Valor del inventario

### Health Check
- `GET /api/health` - Estado del servidor

---

## ❌ Solución de Problemas

### Error: "ER_BAD_DB_ERROR"
**Causa:** Base de datos no existe  
**Solución:** Crea `inventario_db` en phpMyAdmin y ejecuta `database.sql`

### Error: "ECONNREFUSED"
**Causa:** MySQL no está corriendo  
**Solución:** Abre XAMPP e inicia MySQL

### Error: "Cannot find module"
**Causa:** Dependencias no instaladas  
**Solución:** `npm install`

### Error: "Port 3001 already in use"
**Causa:** Otro proceso usa el puerto  
**Solución:** Cambia `PORT` en `.env` o mata el proceso

---

## 📁 Estructura

```
/server/
├── server.js           ← Servidor principal
├── database.sql        ← Script de base de datos
├── .env               ← Configuración
├── test-connection.js  ← Test de conexión DB
├── check-server.js     ← Test del servidor
├── package.json        ← Dependencias
└── README.md          ← Esta guía
```

---

## 🔒 Seguridad

**NOTA:** Este es un proyecto de desarrollo/aprendizaje.

En producción deberías:
- Usar bcrypt para hashear contraseñas
- Implementar JWT para autenticación
- Validar y sanitizar todas las entradas
- Usar HTTPS
- Configurar CORS apropiadamente

---

## 📚 Dependencias

- **express** - Framework web
- **mysql2** - Cliente MySQL con Promises
- **cors** - Middleware CORS
- **dotenv** - Variables de entorno

---

**¡Listo para usar con XAMPP!** 🎉