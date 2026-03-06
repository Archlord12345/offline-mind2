const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const os = require('os');

let mainWindow;
let backendProcess;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0d1117'
  });

  // Load from Vite dev server if VITE_DEV_SERVER_URL exists,
  // otherwise load from the web build folder.
  const startUrl = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173';
  mainWindow.loadURL(startUrl);

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

function startBackend() {
    console.log("Starting Python backend...");

    const backendPath = path.join(__dirname, '../backend/main.py');
    const pythonCmd = os.platform() === 'win32' ? 'python' : 'python3';

    backendProcess = spawn(pythonCmd, [backendPath], {
      env: { ...process.env, OLLAMA_URL: "http://localhost:11434/api/generate" }
    });

    backendProcess.stdout.on('data', (data) => {
        console.log(`Backend Log: ${data}`);
    });

    backendProcess.stderr.on('data', (data) => {
        console.error(`Backend Error Log: ${data}`);
    });

    backendProcess.on('error', (err) => {
        console.error('Failed to start backend process:', err);
    });
}

app.on('ready', () => {
    // startBackend(); // Start the AI bridge backend when Electron is ready
    createWindow();
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
  if (backendProcess) {
    console.log("Killing backend process...");
    backendProcess.kill();
  }
});

app.on('activate', function () {
  if (mainWindow === null) {
    createWindow();
  }
});
