const mysql = require('mysql2/promise');

async function checkImageUrls() {
  const connection = await mysql.createConnection({
    host: '5.161.115.232',
    port: 3306,
    user: 'app',
    password: 'lnC3bz5Qy93R',
    database: 'loja_fisica'
  });

  try {
    console.log('🔍 Verificando URLs das imagens...');
    
    // Buscar algumas URLs de imagem
    const [rows] = await connection.execute(
      'SELECT CODIGO_INTERNO, DESCRICAO, img FROM vw_dprodutos WHERE img IS NOT NULL LIMIT 10'
    );
    
    console.log('📸 Amostras de URLs encontradas:');
    rows.forEach((row, index) => {
      console.log(`${index + 1}. Código: ${row.CODIGO_INTERNO}`);
      console.log(`   Descrição: ${row.DESCRICAO}`);
      console.log(`   URL: ${row.img}`);
      console.log('---');
    });
    
    // Verificar padrões de URL
    const urlPatterns = {};
    rows.forEach(row => {
      if (row.img) {
        const domain = row.img.match(/https?:\/\/([^/]+)/)?.[1] || 'unknown';
        urlPatterns[domain] = (urlPatterns[domain] || 0) + 1;
      }
    });
    
    console.log('🌐 Padrões de domínio encontrados:');
    Object.entries(urlPatterns).forEach(([domain, count]) => {
      console.log(`   ${domain}: ${count} URLs`);
    });
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await connection.end();
  }
}

checkImageUrls();