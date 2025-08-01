const { ipcRenderer } = require('electron');

class SunoClone {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.musicHistory = [];
    }

    initializeElements() {
        this.promptInput = document.getElementById('prompt');
        this.genreSelect = document.getElementById('genre');
        this.moodSelect = document.getElementById('mood');
        this.durationSelect = document.getElementById('duration');
        this.generateBtn = document.getElementById('generateBtn');
        this.btnText = document.querySelector('.btn-text');
        this.loadingSpinner = document.querySelector('.loading-spinner');
        this.statusDiv = document.getElementById('status');
        this.audioPlayer = document.getElementById('audioPlayer');
        this.audioElement = document.getElementById('audioElement');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.shareBtn = document.getElementById('shareBtn');
        this.musicHistoryDiv = document.getElementById('musicHistory');
    }

    bindEvents() {
        this.generateBtn.addEventListener('click', () => this.generateMusic());
        this.downloadBtn.addEventListener('click', () => this.downloadMusic());
        this.shareBtn.addEventListener('click', () => this.shareMusic());
        
        // Permitir gerar música com Enter
        this.promptInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.generateMusic();
            }
        });
    }

    async generateMusic() {
        const prompt = this.promptInput.value.trim();
        
        if (!prompt) {
            this.showStatus('Por favor, descreva a música que você quer criar.', 'error');
            return;
        }

        this.setLoading(true);
        this.showStatus('Gerando sua música... Isso pode levar alguns momentos.', 'loading');

        try {
            const musicData = {
                prompt: prompt,
                genre: this.genreSelect.value,
                mood: this.moodSelect.value,
                duration: parseInt(this.durationSelect.value)
            };

            const result = await ipcRenderer.invoke('generate-music', musicData);

            if (result.success) {
                this.showStatus(result.message, 'success');
                this.displayGeneratedMusic(result, musicData);
                this.addToHistory(musicData, result);
            } else {
                this.showStatus(result.message, 'error');
            }
        } catch (error) {
            this.showStatus('Erro inesperado ao gerar música: ' + error.message, 'error');
        } finally {
            this.setLoading(false);
        }
    }

    displayGeneratedMusic(result, musicData) {
        this.audioPlayer.style.display = 'block';
        
        // Configurar elemento de áudio com a URL real
        this.audioElement.src = result.audioUrl;
        this.audioElement.load(); // Recarregar o elemento de áudio
        
        // Armazenar dados para download
        this.currentAudioData = {
            url: result.audioUrl,
            filename: result.filename,
            musicData: musicData
        };
        
        // Configurar eventos do player de áudio
        this.setupAudioEvents();
    }

    setupAudioEvents() {
        // Remover listeners anteriores
        this.audioElement.removeEventListener('loadstart', this.onAudioLoadStart);
        this.audioElement.removeEventListener('canplay', this.onAudioCanPlay);
        this.audioElement.removeEventListener('error', this.onAudioError);
        this.audioElement.removeEventListener('ended', this.onAudioEnded);
        
        // Adicionar novos listeners
        this.onAudioLoadStart = () => {
            this.showStatus('Carregando áudio...', 'loading');
        };
        
        this.onAudioCanPlay = () => {
            this.showStatus('Áudio carregado! Clique em play para ouvir.', 'success');
        };
        
        this.onAudioError = (e) => {
            this.showStatus('Erro ao carregar áudio: ' + e.message, 'error');
        };
        
        this.onAudioEnded = () => {
            this.showStatus('Reprodução finalizada.', 'success');
        };
        
        this.audioElement.addEventListener('loadstart', this.onAudioLoadStart);
        this.audioElement.addEventListener('canplay', this.onAudioCanPlay);
        this.audioElement.addEventListener('error', this.onAudioError);
        this.audioElement.addEventListener('ended', this.onAudioEnded);
    }

    createMockAudio() {
        // Método removido - agora usamos áudio real do backend
    }

    addToHistory(musicData, result) {
        const historyItem = {
            id: Date.now(),
            prompt: musicData.prompt,
            genre: musicData.genre || 'Automático',
            mood: musicData.mood || 'Automático',
            duration: musicData.duration,
            timestamp: new Date().toLocaleString('pt-BR'),
            audioUrl: result.audioUrl
        };

        this.musicHistory.unshift(historyItem);
        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        if (this.musicHistory.length === 0) {
            this.musicHistoryDiv.innerHTML = '<p class="empty-history">Nenhuma música gerada ainda.</p>';
            return;
        }

        const historyHTML = this.musicHistory.map(item => `
            <div class="history-item">
                <h4>Música #${item.id}</h4>
                <p><strong>Prompt:</strong> ${item.prompt}</p>
                <p><strong>Gênero:</strong> ${item.genre} | <strong>Humor:</strong> ${item.mood} | <strong>Duração:</strong> ${item.duration}s</p>
                <p><strong>Criado em:</strong> ${item.timestamp}</p>
                <audio controls>
                    <source src="${item.audioUrl}" type="audio/mpeg">
                    Seu navegador não suporta o elemento de áudio.
                </audio>
            </div>
        `).join('');

        this.musicHistoryDiv.innerHTML = historyHTML;
    }

    downloadMusic() {
        if (!this.currentAudioData) {
            this.showStatus('Nenhuma música disponível para download.', 'error');
            return;
        }
        
        // Criar link de download
        const link = document.createElement('a');
        link.href = this.currentAudioData.url;
        link.download = this.currentAudioData.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showStatus('Download iniciado!', 'success');
    }

    shareMusic() {
        if (!this.currentAudioData) {
            this.showStatus('Nenhuma música disponível para compartilhar.', 'error');
            return;
        }
        
        // Copiar URL para clipboard
        navigator.clipboard.writeText(this.currentAudioData.url).then(() => {
            this.showStatus('Link copiado para a área de transferência!', 'success');
        }).catch(() => {
            this.showStatus('Erro ao copiar link. URL: ' + this.currentAudioData.url, 'error');
        });
    }

    setLoading(isLoading) {
        this.generateBtn.disabled = isLoading;
        
        if (isLoading) {
            this.btnText.style.display = 'none';
            this.loadingSpinner.style.display = 'inline';
        } else {
            this.btnText.style.display = 'inline';
            this.loadingSpinner.style.display = 'none';
        }
    }

    showStatus(message, type) {
        this.statusDiv.textContent = message;
        this.statusDiv.className = `status-message ${type}`;
        this.statusDiv.style.display = 'block';

        // Auto-hide success and loading messages after 5 seconds
        if (type === 'success' || type === 'loading') {
            setTimeout(() => {
                this.statusDiv.style.display = 'none';
            }, 5000);
        }
    }
}

// Inicializar a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    new SunoClone();
});

