const { app, BrowserWindow, dialog } = require('electron');
const path = require('node:path');

app.setName('OficinaPro');

let apiServer;
let encerrando = false;

const abrirJanela = async () => {
  process.env.APP_DATA_DIR = process.env.APP_DATA_DIR
    || path.join(app.getPath('userData'), 'dados');
  const { iniciarServidor } = require('../backend/server');
  apiServer = await iniciarServidor({ host: '127.0.0.1', port: 0 });

  const janela = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    icon: path.join(__dirname, '../build/icon.ico'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  janela.once('ready-to-show', () => janela.show());
  janela.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  await janela.loadURL(`http://127.0.0.1:${apiServer.address().port}`);
};

const instanciaUnica = app.requestSingleInstanceLock();

if (instanciaUnica) {
  app.whenReady().then(async () => {
    try {
      await abrirJanela();
    } catch (error) {
      console.error('Não foi possível iniciar o OficinaPro:', error);
      await dialog.showMessageBox({
        type: 'error',
        title: 'Falha ao iniciar',
        message: 'Não foi possível iniciar o OficinaPro.',
        detail: error.message
      });
      app.quit();
    }
  });
} else {
  app.quit();
}

app.on('window-all-closed', () => app.quit());

app.on('before-quit', (event) => {
  if (encerrando) return;

  event.preventDefault();
  encerrando = true;

  (async () => {
    if (apiServer) {
      await new Promise((resolve) => apiServer.close(resolve));
    }
    const { pool } = require('../backend/server');
    await pool.close();
    app.quit();
  })().catch((error) => {
    console.error('Erro ao encerrar o OficinaPro:', error);
    app.exit(1);
  });
});
