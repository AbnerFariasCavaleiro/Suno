# Suno Clone - Gerador de Música com IA

Um aplicativo desktop similar ao Suno para geração de música usando inteligência artificial, desenvolvido com Electron e Python.

## 🎵 Funcionalidades

- **Geração de música a partir de texto**: Descreva a música que você quer e deixe a IA criar
- **Múltiplos gêneros**: Pop, Rock, Jazz, Clássica, Eletrônica, Hip-Hop, Country, Blues
- **Controle de humor**: Alegre, Triste, Energético, Calmo, Romântico, Misterioso
- **Duração personalizável**: De 30 segundos a 3 minutos
- **Reprodução integrada**: Player de áudio embutido
- **Download de músicas**: Salve suas criações localmente
- **Histórico**: Acompanhe todas as músicas geradas

## 🚀 Instalação e Uso

### Pré-requisitos

- **Python 3.7+** com pip
- **Node.js 14+** com npm
- **Windows 10+** (para instalação final)

### Instalação das Dependências

1. **Backend (Python)**:
   ```bash
   cd backend
   pip install flask flask-cors numpy
   ```

2. **Frontend (Electron)**:
   ```bash
   npm install
   ```

### Executando o Aplicativo

1. **Inicie o backend**:
   ```bash
   cd backend
   python app.py
   ```
   
   Ou no Windows, execute: `start_backend.bat`

2. **Inicie o aplicativo Electron**:
   ```bash
   npm start
   ```

### Gerando Instalador para Windows

```bash
npm run build
```

O instalador será criado na pasta `dist/`.

## 🏗️ Arquitetura

- **Frontend**: Electron (HTML, CSS, JavaScript)
- **Backend**: Flask (Python)
- **Geração de Música**: Modelo mock (pode ser substituído por MusicGen, AudioGen, etc.)
- **Empacotamento**: electron-builder

## 📁 Estrutura do Projeto

```
suno-clone/
├── main.js              # Processo principal do Electron
├── index.html           # Interface do usuário
├── styles.css           # Estilos da interface
├── renderer.js          # Lógica do frontend
├── package.json         # Configurações do Node.js
├── start_backend.bat    # Script para iniciar backend no Windows
├── backend/
│   ├── app.py          # Servidor Flask
│   └── generated_audio/ # Músicas geradas
├── assets/             # Ícones e recursos
└── dist/              # Instaladores gerados
```

## 🎛️ API Endpoints

- `POST /generate` - Gerar música
- `GET /download/<filename>` - Baixar música
- `GET /list` - Listar músicas geradas
- `GET /health` - Verificar status do servidor

## 🔧 Personalização

### Substituindo o Modelo de IA

O aplicativo atualmente usa um gerador mock. Para usar um modelo real:

1. Substitua a classe `MockMusicGenerator` em `backend/app.py`
2. Integre modelos como MusicGen, AudioGen ou Riffusion
3. Ajuste os parâmetros de entrada conforme necessário

### Adicionando Novos Gêneros

Edite os arrays `genre_frequencies` em `backend/app.py` e as opções em `index.html`.

## 🐛 Solução de Problemas

### Backend não conecta
- Verifique se o Python está instalado
- Confirme que as dependências foram instaladas: `pip install flask flask-cors numpy`
- Certifique-se de que a porta 5000 não está em uso

### Aplicativo não inicia
- Verifique se o Node.js está instalado
- Execute `npm install` para instalar dependências
- Tente `npm run dev` para modo de desenvolvimento

### Erro ao gerar instalador
- Instale electron-builder: `npm install electron-builder --save-dev`
- Certifique-se de ter um ícone em `assets/icon.ico`

## 📝 Licença

MIT License - veja o arquivo LICENSE para detalhes.

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 🎯 Roadmap

- [ ] Integração com modelos de IA reais (MusicGen, AudioGen)
- [ ] Suporte a mais formatos de áudio
- [ ] Interface para ajuste fino de parâmetros
- [ ] Compartilhamento online
- [ ] Colaboração em tempo real
- [ ] Suporte a plugins VST

---

Desenvolvido com ❤️ para democratizar a criação musical com IA.

