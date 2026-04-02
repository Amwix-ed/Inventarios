console.log('🔍 Verificando servidor backend...\n');

const PORT = process.env.PORT || 3001;
const API_URL = `http://localhost:${PORT}/api/health`;

async function checkServer() {
  try {
    console.log(`📡 Intentando conectar a: ${API_URL}`);
    
    const response = await fetch(API_URL);
    
    if (response.ok) {
      const data = await response.json();
      console.log('\n✅ Servidor funcionando correctamente!\n');
      console.log('📊 Respuesta del servidor:');
      console.log(JSON.stringify(data, null, 2));
      console.log('\n🎉 TODO OK! El servidor está respondiendo.\n');
      process.exit(0);
    } else {
      console.error(`\n❌ Servidor respondió con error: ${response.status}`);
      console.error('   El servidor está corriendo pero hay un problema.\n');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ No se pudo conectar al servidor.\n');
    
    if (error.code === 'ECONNREFUSED') {
      console.error('📋 El servidor NO está corriendo.\n');
      console.error('Solución:');
      console.error('   1. Abre una terminal');
      console.error('   2. cd server');
      console.error('   3. node server.js');
      console.error('   4. NO cierres esa terminal\n');
    } else {
      console.error(`Error: ${error.message}\n`);
    }
    
    process.exit(1);
  }
}

checkServer();
