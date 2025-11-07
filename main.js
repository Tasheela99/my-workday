const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    fullscreen: false,
    maximized: true,
    frame: true,
    icon: path.join(__dirname, 'public/my-daily-tasks-logo.png'),
    webPreferences: {
      nodeIntegration: true,
    },
  });

  win.maximize();


  // Load Angular app from dist folder
  win.loadFile(path.join(__dirname, 'dist/my-daily-tasks/browser/index.html'));

  // Uncomment for debugging
  // win.webContents.openDevTools();

  // Optional: Handle full-screen exit (for example, pressing ESC)
  win.on('leave-full-screen', () => {
    win.setFullScreen(true);
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
