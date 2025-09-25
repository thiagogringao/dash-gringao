const https = require('https');

// URLs que estão falhando no console
const failingUrls = [
  'https://i.ibb.co/1JYN997x/0000000003015.jpg',
  'https://i.ibb.co/wZ7SFtY4/0000000023342.jpg',
  'https://i.ibb.co/NnKnzsnx/0000000003013.jpg',
  'https://i.ibb.co/hFvsp6sD/0000000024191.jpg',
  'https://i.ibb.co/whbK93Lh/0000000024233.jpg'
];

// URLs corrigidas (removendo caracteres extras do ID)
const correctedUrls = [
  'https://i.ibb.co/1JYN997/0000000003015.jpg',
  'https://i.ibb.co/wZ7SFtY/0000000023342.jpg', 
  'https://i.ibb.co/NnKnzsn/0000000003013.jpg',
  'https://i.ibb.co/hFvsp6s/0000000024191.jpg',
  'https://i.ibb.co/whbK93L/0000000024233.jpg'
];

function testUrl(url) {
  return new Promise((resolve) => {
    const req = https.request(url, { method: 'HEAD' }, (res) => {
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

async function analyzeUrls() {
  console.log('🔍 Analisando URLs que estão falhando no console...');
  
  console.log('\n❌ Testando URLs originais (com caracteres extras):');
  for (let i = 0; i < failingUrls.length; i++) {
    const result = await testUrl(failingUrls[i]);
    console.log(`${result.success ? '✅' : '❌'} ${result.status} - ${failingUrls[i]}`);
    if (result.error) {
      console.log(`   Erro: ${result.error}`);
    }
  }
  
  console.log('\n🔧 Testando URLs corrigidas (sem caracteres extras):');
  for (let i = 0; i < correctedUrls.length; i++) {
    const result = await testUrl(correctedUrls[i]);
    console.log(`${result.success ? '✅' : '❌'} ${result.status} - ${correctedUrls[i]}`);
    if (result.error) {
      console.log(`   Erro: ${result.error}`);
    }
  }
  
  console.log('\n📋 Análise do problema:');
  console.log('1. URLs no banco têm formato: https://i.ibb.co/[ID+EXTRAS]/[filename].jpg');
  console.log('2. i.ibb.co espera formato: https://i.ibb.co/[ID]/[filename].jpg');
  console.log('3. Os caracteres extras no ID estão causando erro 404/ERR_ABORTED');
  console.log('4. Solução: Remover caracteres extras do ID da imagem');
  
  console.log('\n🛠️ Padrão de correção necessário:');
  for (let i = 0; i < Math.min(3, failingUrls.length); i++) {
    const original = failingUrls[i];
    const corrected = correctedUrls[i];
    const originalId = original.match(/\/([^/]+)\/[^/]+\.jpg$/)?.[1];
    const correctedId = corrected.match(/\/([^/]+)\/[^/]+\.jpg$/)?.[1];
    console.log(`Original ID: ${originalId} → Corrigido: ${correctedId}`);
  }
}

analyzeUrls();