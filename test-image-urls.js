const https = require('https');
const http = require('http');

// URLs de exemplo do banco
const testUrls = [
  'https://i.ibb.co/yccmdJq5/0000000006237.jpg',
  'https://i.ibb.co/tMXF3R7M/0000000010008.jpg',
  'https://i.ibb.co/6RNtxMS9/0000000010455.jpg'
];

// URLs corrigidas (removendo caracteres extras)
const correctedUrls = [
  'https://i.ibb.co/yccmdJq/0000000006237.jpg',
  'https://i.ibb.co/tMXF3R7/0000000010008.jpg', 
  'https://i.ibb.co/6RNtxMS/0000000010455.jpg'
];

function testUrl(url) {
  return new Promise((resolve) => {
    const client = url.startsWith('https') ? https : http;
    
    const req = client.request(url, { method: 'HEAD' }, (res) => {
      resolve({
        url,
        status: res.statusCode,
        success: res.statusCode >= 200 && res.statusCode < 300
      });
    });
    
    req.on('error', (error) => {
      resolve({
        url,
        status: 'ERROR',
        success: false,
        error: error.message
      });
    });
    
    req.setTimeout(5000, () => {
      req.destroy();
      resolve({
        url,
        status: 'TIMEOUT',
        success: false,
        error: 'Request timeout'
      });
    });
    
    req.end();
  });
}

async function testAllUrls() {
  console.log('🧪 Testando URLs originais do banco...');
  
  for (const url of testUrls) {
    const result = await testUrl(url);
    console.log(`${result.success ? '✅' : '❌'} ${url} - Status: ${result.status}`);
    if (result.error) {
      console.log(`   Erro: ${result.error}`);
    }
  }
  
  console.log('\n🔧 Testando URLs corrigidas...');
  
  for (const url of correctedUrls) {
    const result = await testUrl(url);
    console.log(`${result.success ? '✅' : '❌'} ${url} - Status: ${result.status}`);
    if (result.error) {
      console.log(`   Erro: ${result.error}`);
    }
  }
  
  console.log('\n📋 Análise:');
  console.log('- URLs originais têm caracteres extras no ID da imagem');
  console.log('- Formato correto: https://i.ibb.co/[ID]/[filename].jpg');
  console.log('- Formato incorreto: https://i.ibb.co/[ID+extras]/[filename].jpg');
}

testAllUrls();