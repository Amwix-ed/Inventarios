import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configuración de MySQL
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'inventario_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Pool de conexiones
let pool;

// Inicializar conexión a la base de datos
async function initDatabase() {
  try {
    pool = mysql.createPool(dbConfig);
    
    // Probar conexión
    const connection = await pool.getConnection();
    console.log('✅ Conectado a MySQL exitosamente');
    connection.release();
  } catch (error) {
    console.error('❌ Error conectando a MySQL:', error.message);
    console.log('\n📋 Asegúrate de:');
    console.log('  1. XAMPP está corriendo');
    console.log('  2. MySQL está activo');
    console.log('  3. La base de datos "inventario_db" existe');
    console.log('  4. Has ejecutado el script database.sql\n');
    process.exit(1);
  }
}

// ==================== HELPER FUNCTIONS ====================
function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ==================== HEALTH CHECK ====================
app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM users');
    res.json({ 
      status: 'ok', 
      database: 'connected',
      users: rows[0].count,
      timestamp: new Date().toISOString() 
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error', 
      database: 'disconnected',
      error: error.message 
    });
  }
});

// ==================== AUTH ROUTES ====================

// Registro
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, name, role = 'user' } = req.body;

    console.log('📝 Intento de registro:', { email, name, role });

    if (!email || !password || !name) {
      console.log('❌ Faltan campos requeridos');
      return res.status(400).json({ error: 'Email, password y name son requeridos' });
    }

    // Verificar si el usuario ya existe
    const [existingUsers] = await pool.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      console.log('❌ Email ya registrado:', email);
      return res.status(400).json({ error: 'El email ya está registrado. Por favor inicia sesión.' });
    }

    // Crear nuevo usuario
    const userId = generateId('user');
    await pool.query(
      'INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)',
      [userId, email, password, name, role]
    );

    const [newUser] = await pool.query(
      'SELECT id, email, name, role, created_at FROM users WHERE id = ?',
      [userId]
    );

    console.log('✅ Usuario registrado exitosamente:', newUser[0]);

    res.json({
      message: 'Usuario creado exitosamente',
      user: newUser[0]
    });
  } catch (error) {
    console.error('❌ Signup error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('🔐 Intento de login:', { email, password: '***' });

    if (!email || !password) {
      console.log('❌ Faltan credenciales');
      return res.status(400).json({ error: 'Email y password son requeridos' });
    }

    const [users] = await pool.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    console.log('📊 Usuarios encontrados:', users.length);

    if (users.length === 0) {
      console.log('❌ Usuario no encontrado con email:', email);
      return res.status(401).json({ error: 'Email no encontrado. Verifica tus credenciales o regístrate.' });
    }

    const user = users[0];
    console.log('👤 Usuario encontrado:', { email: user.email, role: user.role, passwordMatch: user.password === password });

    if (user.password !== password) {
      console.log('❌ Contraseña incorrecta');
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    const { password: _, ...userWithoutPassword } = user;

    console.log('✅ Login exitoso:', userWithoutPassword);

    res.json({
      access_token: user.id,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Obtener usuario actual
app.get('/api/auth/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Token no proporcionado' });
    }

    const [users] = await pool.query(
      'SELECT id, email, name, role, created_at FROM users WHERE id = ?',
      [token]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json({ user: users[0] });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== PRODUCTS ROUTES ====================

// Obtener todos los productos
app.get('/api/products', async (req, res) => {
  try {
    const [products] = await pool.query(`
      SELECT p.*, c.name as categoryName, c.color as categoryColor
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.created_at DESC
    `);
    
    res.json({ products });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Obtener un producto
app.get('/api/products/:id', async (req, res) => {
  try {
    const [products] = await pool.query(
      'SELECT * FROM products WHERE id = ?',
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json({ product: products[0] });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Crear producto
app.post('/api/products', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [token]);

    if (users.length === 0 || (users[0].role !== 'admin' && users[0].role !== 'manager')) {
      return res.status(403).json({ error: 'No tienes permisos para crear productos' });
    }

    const productData = req.body;

    if (!productData.name || !productData.sku || productData.price === undefined) {
      return res.status(400).json({ error: 'Nombre, SKU y precio son requeridos' });
    }

    const productId = generateId('prod');
    await pool.query(
      `INSERT INTO products (id, name, sku, description, price, stock, min_stock, category_id, product_type) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        productId,
        productData.name,
        productData.sku,
        productData.description || '',
        productData.price,
        productData.stock || 0,
        productData.minStock || 0,
        productData.categoryId || null,
        productData.productType || 'physical'
      ]
    );

    const [newProduct] = await pool.query(
      'SELECT * FROM products WHERE id = ?',
      [productId]
    );

    res.json({ product: newProduct[0] });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Actualizar producto
app.put('/api/products/:id', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [token]);

    if (users.length === 0 || (users[0].role !== 'admin' && users[0].role !== 'manager')) {
      return res.status(403).json({ error: 'No tienes permisos para editar productos' });
    }

    const updates = req.body;
    const productId = req.params.id;

    await pool.query(
      `UPDATE products SET 
        name = ?, 
        sku = ?, 
        description = ?, 
        price = ?, 
        stock = ?, 
        min_stock = ?, 
        category_id = ?, 
        product_type = ?
       WHERE id = ?`,
      [
        updates.name,
        updates.sku,
        updates.description,
        updates.price,
        updates.stock,
        updates.minStock,
        updates.categoryId || null,
        updates.productType || 'physical',
        productId
      ]
    );

    const [updatedProduct] = await pool.query(
      'SELECT * FROM products WHERE id = ?',
      [productId]
    );

    res.json({ product: updatedProduct[0] });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Eliminar producto
app.delete('/api/products/:id', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [token]);

    if (users.length === 0 || users[0].role !== 'admin') {
      return res.status(403).json({ error: 'Solo los administradores pueden eliminar productos' });
    }

    await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);

    res.json({ message: 'Producto eliminado exitosamente' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== CATEGORIES ROUTES ====================

// Obtener todas las categorías
app.get('/api/categories', async (req, res) => {
  try {
    const [categories] = await pool.query('SELECT * FROM categories ORDER BY name');
    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Crear categoría
app.post('/api/categories', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [token]);

    if (users.length === 0 || (users[0].role !== 'admin' && users[0].role !== 'manager')) {
      return res.status(403).json({ error: 'No tienes permisos para crear categorías' });
    }

    const categoryData = req.body;

    if (!categoryData.name) {
      return res.status(400).json({ error: 'El nombre es requerido' });
    }

    const categoryId = generateId('cat');
    await pool.query(
      'INSERT INTO categories (id, name, description, color) VALUES (?, ?, ?, ?)',
      [categoryId, categoryData.name, categoryData.description || '', categoryData.color || '#3B82F6']
    );

    const [newCategory] = await pool.query(
      'SELECT * FROM categories WHERE id = ?',
      [categoryId]
    );

    res.json({ category: newCategory[0] });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Eliminar categoría
app.delete('/api/categories/:id', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [token]);

    if (users.length === 0 || users[0].role !== 'admin') {
      return res.status(403).json({ error: 'Solo los administradores pueden eliminar categorías' });
    }

    await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);

    res.json({ message: 'Categoría eliminada exitosamente' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== MOVEMENTS ROUTES ====================

// Obtener todos los movimientos
app.get('/api/movements', async (req, res) => {
  try {
    const [movements] = await pool.query(`
      SELECT m.*, u.name as userName
      FROM movements m
      LEFT JOIN users u ON m.created_by = u.id
      ORDER BY m.created_at DESC
    `);
    
    res.json({ movements });
  } catch (error) {
    console.error('Get movements error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Obtener movimientos por producto
app.get('/api/movements/product/:productId', async (req, res) => {
  try {
    const [movements] = await pool.query(
      'SELECT * FROM movements WHERE product_id = ? ORDER BY created_at DESC',
      [req.params.productId]
    );
    
    res.json({ movements });
  } catch (error) {
    console.error('Get product movements error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Crear movimiento
app.post('/api/movements', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [token]);

    if (users.length === 0) {
      return res.status(401).json({ error: 'Usuario no autenticado' });
    }

    const user = users[0];
    const movementData = req.body;

    if (!movementData.productId || !movementData.type || !movementData.quantity) {
      return res.status(400).json({ error: 'productId, type y quantity son requeridos' });
    }

    // Obtener producto
    const [products] = await pool.query(
      'SELECT * FROM products WHERE id = ?',
      [movementData.productId]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const product = products[0];

    // Calcular nuevo stock
    let newStock = product.stock;
    if (movementData.type === 'in') {
      newStock += movementData.quantity;
    } else if (movementData.type === 'out') {
      newStock -= movementData.quantity;
      if (newStock < 0) {
        return res.status(400).json({ error: 'Stock insuficiente' });
      }
    }

    // Crear movimiento
    const movementId = generateId('mov');
    await pool.query(
      `INSERT INTO movements (id, product_id, product_name, type, quantity, reason, created_by, user_name) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        movementId,
        movementData.productId,
        product.name,
        movementData.type,
        movementData.quantity,
        movementData.reason || '',
        user.id,
        user.name
      ]
    );

    // Actualizar stock del producto
    await pool.query(
      'UPDATE products SET stock = ? WHERE id = ?',
      [newStock, product.id]
    );

    const [newMovement] = await pool.query(
      'SELECT * FROM movements WHERE id = ?',
      [movementId]
    );

    const [updatedProduct] = await pool.query(
      'SELECT * FROM products WHERE id = ?',
      [product.id]
    );

    res.json({
      movement: newMovement[0],
      product: updatedProduct[0]
    });
  } catch (error) {
    console.error('Create movement error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== REPORTS ROUTES ====================

// Valor del inventario
app.get('/api/reports/inventory-value', async (req, res) => {
  try {
    const [products] = await pool.query('SELECT * FROM products');

    const totalValue = products.reduce(
      (sum, p) => sum + (p.stock * p.price),
      0
    );

    const totalProducts = products.length;
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    const lowStockProducts = products.filter(p => p.stock < p.min_stock).length;

    res.json({
      totalValue,
      totalProducts,
      totalStock,
      lowStockProducts,
      products
    });
  } catch (error) {
    console.error('Get inventory value error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== INICIAR SERVIDOR ====================

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📊 API disponible en http://localhost:${PORT}/api`);
    console.log(`💚 Health check: http://localhost:${PORT}/api/health\n`);
  });
});

// Manejo de cierre graceful
process.on('SIGINT', async () => {
  console.log('\n👋 Cerrando servidor...');
  if (pool) {
    await pool.end();
  }
  process.exit(0);
});