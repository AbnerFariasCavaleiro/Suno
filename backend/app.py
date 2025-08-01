from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
import tempfile
import numpy as np
import wave
import json
from datetime import datetime
import threading
import time

app = Flask(__name__)
CORS(app)  # Permitir CORS para todas as rotas

# Configurações
AUDIO_DIR = os.path.join(os.path.dirname(__file__), 'generated_audio')
os.makedirs(AUDIO_DIR, exist_ok=True)

class MockMusicGenerator:
    """
    Gerador de música mock para demonstração.
    Em uma implementação real, isso seria substituído por um modelo de IA como MusicGen.
    """
    
    def __init__(self):
        self.sample_rate = 44100
        
    def generate_tone_sequence(self, duration, genre, mood):
        """Gera uma sequência de tons baseada no gênero e humor"""
        
        # Frequências base para diferentes gêneros
        genre_frequencies = {
            'pop': [261.63, 293.66, 329.63, 349.23, 392.00],  # C, D, E, F, G
            'rock': [220.00, 246.94, 277.18, 293.66, 329.63],  # A, B, C#, D, E
            'jazz': [261.63, 311.13, 369.99, 415.30, 466.16],  # C, Eb, F#, Ab, Bb
            'classical': [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88],  # C major scale
            'electronic': [130.81, 146.83, 164.81, 174.61, 196.00],  # Lower octave
            'hip-hop': [65.41, 73.42, 82.41, 87.31, 98.00],  # Very low frequencies
            'country': [196.00, 220.00, 246.94, 261.63, 293.66],  # G, A, B, C, D
            'blues': [220.00, 261.63, 293.66, 329.63, 369.99]  # A, C, D, E, F#
        }
        
        # Modificadores de humor
        mood_modifiers = {
            'happy': 1.1,
            'sad': 0.9,
            'energetic': 1.2,
            'calm': 0.8,
            'romantic': 0.95,
            'mysterious': 0.85
        }
        
        frequencies = genre_frequencies.get(genre, genre_frequencies['pop'])
        mood_modifier = mood_modifiers.get(mood, 1.0)
        
        # Aplicar modificador de humor
        frequencies = [f * mood_modifier for f in frequencies]
        
        # Gerar áudio
        samples = []
        note_duration = duration / len(frequencies)
        
        for freq in frequencies:
            t = np.linspace(0, note_duration, int(self.sample_rate * note_duration))
            
            # Gerar onda senoidal com envelope
            wave_data = np.sin(2 * np.pi * freq * t)
            
            # Aplicar envelope (fade in/out)
            envelope = np.ones_like(wave_data)
            fade_samples = int(0.1 * len(wave_data))
            envelope[:fade_samples] = np.linspace(0, 1, fade_samples)
            envelope[-fade_samples:] = np.linspace(1, 0, fade_samples)
            
            wave_data *= envelope * 0.3  # Reduzir volume
            samples.extend(wave_data)
        
        return np.array(samples)
    
    def generate_music(self, prompt, genre='', mood='', duration=30):
        """Gera música baseada nos parâmetros fornecidos"""
        
        # Se gênero/humor não especificados, tentar extrair do prompt
        if not genre:
            genre = self.extract_genre_from_prompt(prompt)
        if not mood:
            mood = self.extract_mood_from_prompt(prompt)
            
        # Gerar áudio
        audio_data = self.generate_tone_sequence(duration, genre, mood)
        
        # Salvar arquivo
        filename = f"music_{int(time.time())}.wav"
        filepath = os.path.join(AUDIO_DIR, filename)
        
        # Converter para int16
        audio_data = (audio_data * 32767).astype(np.int16)
        
        with wave.open(filepath, 'w') as wav_file:
            wav_file.setnchannels(1)  # Mono
            wav_file.setsampwidth(2)  # 16-bit
            wav_file.setframerate(self.sample_rate)
            wav_file.writeframes(audio_data.tobytes())
        
        return {
            'filename': filename,
            'filepath': filepath,
            'duration': duration,
            'genre': genre,
            'mood': mood
        }
    
    def extract_genre_from_prompt(self, prompt):
        """Extrai gênero do prompt de texto"""
        prompt_lower = prompt.lower()
        
        genres = ['pop', 'rock', 'jazz', 'classical', 'electronic', 'hip-hop', 'country', 'blues']
        
        for genre in genres:
            if genre in prompt_lower:
                return genre
        
        return 'pop'  # Default
    
    def extract_mood_from_prompt(self, prompt):
        """Extrai humor do prompt de texto"""
        prompt_lower = prompt.lower()
        
        mood_keywords = {
            'happy': ['alegre', 'feliz', 'animado', 'divertido', 'upbeat'],
            'sad': ['triste', 'melancólico', 'depressivo', 'sombrio'],
            'energetic': ['energético', 'rápido', 'intenso', 'poderoso'],
            'calm': ['calmo', 'relaxante', 'suave', 'tranquilo'],
            'romantic': ['romântico', 'amor', 'paixão', 'carinhoso'],
            'mysterious': ['misterioso', 'sombrio', 'enigmático', 'escuro']
        }
        
        for mood, keywords in mood_keywords.items():
            if any(keyword in prompt_lower for keyword in keywords):
                return mood
        
        return 'happy'  # Default

# Instância do gerador
music_generator = MockMusicGenerator()

@app.route('/health', methods=['GET'])
def health_check():
    """Endpoint de verificação de saúde"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

@app.route('/generate', methods=['POST'])
def generate_music():
    """Endpoint principal para geração de música"""
    try:
        data = request.get_json()
        
        if not data or 'prompt' not in data:
            return jsonify({'error': 'Prompt é obrigatório'}), 400
        
        prompt = data['prompt']
        genre = data.get('genre', '')
        mood = data.get('mood', '')
        duration = data.get('duration', 30)
        
        # Validar duração
        if duration < 10 or duration > 300:
            return jsonify({'error': 'Duração deve estar entre 10 e 300 segundos'}), 400
        
        # Gerar música
        result = music_generator.generate_music(prompt, genre, mood, duration)
        
        return jsonify({
            'success': True,
            'message': 'Música gerada com sucesso!',
            'filename': result['filename'],
            'duration': result['duration'],
            'genre': result['genre'],
            'mood': result['mood'],
            'download_url': f'/download/{result["filename"]}'
        })
        
    except Exception as e:
        return jsonify({'error': f'Erro interno: {str(e)}'}), 500

@app.route('/download/<filename>', methods=['GET'])
def download_music(filename):
    """Endpoint para download de arquivos de música"""
    try:
        filepath = os.path.join(AUDIO_DIR, filename)
        
        if not os.path.exists(filepath):
            return jsonify({'error': 'Arquivo não encontrado'}), 404
        
        return send_file(filepath, as_attachment=True, download_name=filename)
        
    except Exception as e:
        return jsonify({'error': f'Erro ao baixar arquivo: {str(e)}'}), 500

@app.route('/list', methods=['GET'])
def list_generated_music():
    """Lista todas as músicas geradas"""
    try:
        files = []
        for filename in os.listdir(AUDIO_DIR):
            if filename.endswith('.wav'):
                filepath = os.path.join(AUDIO_DIR, filename)
                stat = os.stat(filepath)
                files.append({
                    'filename': filename,
                    'size': stat.st_size,
                    'created': datetime.fromtimestamp(stat.st_ctime).isoformat(),
                    'download_url': f'/download/{filename}'
                })
        
        return jsonify({'files': files})
        
    except Exception as e:
        return jsonify({'error': f'Erro ao listar arquivos: {str(e)}'}), 500

if __name__ == '__main__':
    print("🎵 Suno Clone Backend iniciado!")
    print("📡 Servidor rodando em: http://localhost:5000")
    print("🔗 Endpoints disponíveis:")
    print("   - POST /generate - Gerar música")
    print("   - GET /download/<filename> - Baixar música")
    print("   - GET /list - Listar músicas")
    print("   - GET /health - Verificar saúde")
    
    app.run(host='0.0.0.0', port=5000, debug=True)

