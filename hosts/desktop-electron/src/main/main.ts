import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import * as os from 'os';

let prevCpuIdle = 0;
let prevCpuTotal = 0;

function getCpuUsage(): number {
  const cpus = os.cpus();
  let idle = 0;
  let total = 0;
  for (const cpu of cpus) {
    for (const type in cpu.times) {
      total += (cpu.times as Record<string, number>)[type];
    }
    idle += cpu.times.idle;
  }
  const idleDiff = idle - prevCpuIdle;
  const totalDiff = total - prevCpuTotal;
  prevCpuIdle = idle;
  prevCpuTotal = total;
  return totalDiff === 0
    ? 0
    : Math.min(100, Math.max(0, Math.round((1 - idleDiff / totalDiff) * 1000) / 10));
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 960,
    height: 720,
    frame: false, // Frameless window for desktop widget
    transparent: true, // Transparent overlay
    backgroundColor: '#00000000', // 100% transparent window background
    hasShadow: true,
    resizable: true,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
}

// System Stats & Aurora Process Metrics IPC Handler
ipcMain.handle('get-system-stats', () => {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const processMemMB = Math.round((process.memoryUsage().rss / (1024 * 1024)) * 10) / 10;

  return {
    cpu: getCpuUsage(),
    ramPercent: Math.round((usedMem / totalMem) * 1000) / 10,
    usedRamGB: Math.round((usedMem / (1024 * 1024 * 1024)) * 10) / 10,
    totalRamGB: Math.round((totalMem / (1024 * 1024 * 1024)) * 10) / 10,
    uptimeSeconds: Math.floor(os.uptime()),
    platform: os.platform(),
    arch: os.arch(),
    cpuModel: os.cpus()[0]?.model || 'CPU',
    appMemoryMB: processMemMB,
  };
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
