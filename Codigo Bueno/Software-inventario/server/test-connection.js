import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

console.log('🔍 Probando conexión a MySQL...\n');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'inventario_db'
};

console.log('📋 Configuración:');
console.log(`   Host: ${dbConfig.host}`);
console.log(`   User: ${dbConfig.user}`);
console.log(`   Password: ${dbConfig.password ? '***' : '(vacío)'}`);
console.log(`   Database: ${dbConfig.database}\n`);

async function testConnection() {
  try {
    console.log('🔌 Intentando conectar...');
    const connection = await mysql.createConnection(dbConfig);
    console.log('✅ Conexión exitosa!\n');

    console.log('📊 Verificando tablas...');
    const [tables] = await connection.query('SHOW TABLES');
    
    if (tables.length === 0) {
      console.log('⚠️  Base de datos vacía. Debes ejecutar el script database.sql\n');
    } else {
      console.log(`✅ ${tables.length} tablas encontradas:\n`);
      tables.forEach((table, i) => {
        const tableName = Object.values(table)[0];
        console.log(`   ${i + 1}. ${tableName}`);
      });
      console.log();

      // Verificar usuarios
      console.log('👥 Verificando usuarios...');
      const [users] = await connection.query('SELECT id, email, name, role FROM users');
      console.log(`✅ ${users.length} usuarios encontrados:\n`);
      users.forEach(user => {
        console.log(`   📧 ${user.email} (${user.role})`);
      });
    }

    await connection.end();
    console.log('\n✅ TODO OK! La conexión funciona correctamente.\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error de conexión:\n');
    
    if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('   La base de datos "inventario_db" NO existe.');
      console.error('\n📋 Solución:');
      console.error('   1. Abre: http://localhost/phpmyadmin');
      console.error('   2. Clic en "Nueva"');
      console.error('   3. Nombre: inventario_db');
      console.error('   4. Clic en "Crear"');
      console.error('   5. Ejecuta el archivo database.sql\n');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('   MySQL no está corriendo.');
      console.error('\n📋 Solución:');
      console.error('   1. Abre XAMPP Control Panel');
      console.error('   2. Clic en "Start" junto a MySQL');
      console.error('   3. Debe ponerse en VERDE\n');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('   Usuario o contraseña incorrectos.');
      console.error('\n📋 Solución:');
      console.error('   Verifica el archivo /server/.env');
      console.error('   Configuración por defecto de XAMPP:');
      console.error('   DB_USER=root');
      console.error('   DB_PASSWORD=(vacío)\n');
    } else {
      console.error(`   ${error.message}`);
      console.error(`   Código: ${error.code}\n`);
    }
    
    process.exit(1);
  }
}

testConnection();
