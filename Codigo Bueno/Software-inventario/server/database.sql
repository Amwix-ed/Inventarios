-- Script SQL para crear la base de datos en MySQL/XAMPP
-- Ejecutar este script en phpMyAdmin

-- Crear base de datos
CREATE DATABASE IF NOT EXISTS inventario_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE inventario_db;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(100) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role ENUM('admin', 'manager', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de categorías
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    color VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de productos
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INT DEFAULT 0,
    min_stock INT DEFAULT 0,
    category_id VARCHAR(100),
    product_type ENUM('physical', 'digital', 'service') DEFAULT 'physical',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de movimientos
CREATE TABLE IF NOT EXISTS movements (
    id VARCHAR(100) PRIMARY KEY,
    product_id VARCHAR(100) NOT NULL,
    product_name VARCHAR(255),
    type ENUM('in', 'out') NOT NULL,
    quantity INT NOT NULL,
    reason TEXT,
    created_by VARCHAR(100),
    user_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices para mejorar rendimiento
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_movements_product ON movements(product_id);
CREATE INDEX idx_movements_type ON movements(type);
CREATE INDEX idx_movements_date ON movements(created_at);

-- Insertar usuarios de prueba (contraseñas en texto plano para desarrollo)
INSERT INTO users (id, email, password, name, role) VALUES
('admin-001', 'admin@test.com', 'admin123', 'Admin Usuario', 'admin'),
('manager-002', 'manager@test.com', 'manager123', 'Gerente Usuario', 'manager'),
('user-003', 'user@test.com', 'user123', 'Usuario Regular', 'user')
ON DUPLICATE KEY UPDATE email=email;

-- Insertar categorías de prueba
INSERT INTO categories (id, name, description, color) VALUES
('cat-001', 'Electrónica', 'Productos electrónicos y tecnología', '#3B82F6'),
('cat-002', 'Ropa', 'Ropa y accesorios', '#EC4899'),
('cat-003', 'Alimentos', 'Productos alimenticios', '#10B981'),
('cat-004', 'Hogar', 'Artículos para el hogar', '#F59E0B')
ON DUPLICATE KEY UPDATE name=name;

-- Insertar productos de prueba
INSERT INTO products (id, name, sku, description, price, stock, min_stock, category_id, product_type) VALUES
('prod-001', 'Laptop Dell XPS 15', 'LAP-001', 'Laptop de alto rendimiento para profesionales', 1500.00, 25, 5, 'cat-001', 'physical'),
('prod-002', 'Mouse Logitech MX Master', 'MOU-002', 'Mouse inalámbrico profesional', 99.00, 50, 10, 'cat-001', 'physical'),
('prod-003', 'Teclado Mecánico RGB', 'KEY-003', 'Teclado mecánico con iluminación RGB', 150.00, 8, 10, 'cat-001', 'physical'),
('prod-004', 'Monitor LG 27 4K', 'MON-004', 'Monitor 4K de 27 pulgadas', 450.00, 15, 5, 'cat-001', 'physical'),
('prod-005', 'Camisa Formal', 'CAM-005', 'Camisa formal de algodón', 45.00, 100, 20, 'cat-002', 'physical')
ON DUPLICATE KEY UPDATE name=name;

-- Verificar instalación
SELECT 'Base de datos creada exitosamente' AS mensaje;
SELECT COUNT(*) AS total_usuarios FROM users;
SELECT COUNT(*) AS total_categorias FROM categories;
SELECT COUNT(*) AS total_productos FROM products;
