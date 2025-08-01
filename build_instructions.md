# Instruções de Build para Windows

## Pré-requisitos no Windows

1. **Node.js 18+**: Baixe de https://nodejs.org/
2. **Python 3.8+**: Baixe de https://python.org/
3. **Git**: Baixe de https://git-scm.com/

## Passos para Build

### 1. Clonar e Configurar Projeto

```bash
git clone <repository-url>
cd suno-clone
npm install
```

### 2. Instalar Dependências Python

```bash
cd backend
pip install flask flask-cors numpy
cd ..
```

### 3. Testar Aplicativo

```bash
# Terminal 1 - Iniciar backend
cd backend
python app.py

# Terminal 2 - Testar frontend
npm start
```

### 4. Gerar Instalador

```bash
npm run build
```

O instalador será criado em `dist/Suno Clone Setup 1.0.0.exe`

## Estrutura de Arquivos para Distribuição

```
suno-clone-windows/
├── Suno Clone Setup 1.0.0.exe    # Instalador principal
├── backend/                       # Pasta do backend Python
│   ├── app.py
│   ├── requirements.txt
│   └── generated_audio/
├── start_backend.bat              # Script para iniciar backend
└── README.md                      # Instruções para usuário final
```

## Instruções para Usuário Final

1. Execute `Suno Clone Setup 1.0.0.exe`
2. Instale o Python se solicitado
3. Execute `start_backend.bat` para iniciar o servidor
4. Abra o aplicativo Suno Clone

## Notas Técnicas

- O aplicativo requer que o backend Python esteja rodando na porta 5001
- Arquivos de música são salvos em `backend/generated_audio/`
- O aplicativo funciona offline após instalação
- Compatível com Windows 10 e 11

## Troubleshooting

### Backend não inicia
- Verifique se Python está instalado
- Execute: `pip install flask flask-cors numpy`
- Verifique se a porta 5001 está livre

### Aplicativo não conecta
- Certifique-se de que o backend está rodando
- Verifique firewall do Windows
- Tente executar como administrador

### Erro ao gerar música
- Verifique espaço em disco
- Confirme permissões de escrita na pasta do aplicativo
- Reinicie o backend se necessário

