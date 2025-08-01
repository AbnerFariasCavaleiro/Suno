const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const axios = require('axios');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    icon: path.join(__dirname, 'assets/icon.png')
  });

  mainWindow.loadFile('index.html');

  // Abrir DevTools em desenvolvimento
  // mainWindow.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC handler para geração de música
ipcMain.handle('generate-music', async (event, musicData) => {
  try {
    const response = await axios.post('http://localhost:5001/generate', musicData, {
      timeout: 60000 // 60 segundos timeout
    });
    
    if (response.data.success) {
      return {
        success: true,
        audioUrl: `http://localhost:5001${response.data.download_url}`,
        filename: response.data.filename,
        message: response.data.message,
        genre: response.data.genre,
        mood: response.data.mood,
        duration: response.data.duration
      };
    } else {
      return {
        success: false,
        message: response.data.error || 'Erro desconhecido'
      };
    }
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      return {
        success: false,
        message: 'Erro: Backend não está rodando. Inicie o servidor Flask primeiro.'
      };
    }
    return {
      success: false,
      message: 'Erro ao gerar música: ' + error.message
    };
  }
});

