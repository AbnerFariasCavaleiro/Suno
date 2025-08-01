const axios = require('axios');

async function testBackend() {
    try {
        console.log('🧪 Testando backend...');
        
        // Teste de saúde
        const health = await axios.get('http://localhost:5001/health');
        console.log('✅ Health check:', health.data);
        
        // Teste de geração
        const musicData = {
            prompt: 'Uma música rock energética',
            genre: 'rock',
            mood: 'energetic',
            duration: 15
        };
        
        console.log('🎵 Gerando música...');
        const result = await axios.post('http://localhost:5001/generate', musicData);
        console.log('✅ Música gerada:', result.data);
        
        // Teste de download
        const downloadUrl = `http://localhost:5001${result.data.download_url}`;
        console.log('📥 Testando download:', downloadUrl);
        
        const downloadTest = await axios.head(downloadUrl);
        console.log('✅ Download disponível, tamanho:', downloadTest.headers['content-length'], 'bytes');
        
        console.log('🎉 Todos os testes passaram!');
        
    } catch (error) {
        console.error('❌ Erro no teste:', error.message);
    }
}

testBackend();
