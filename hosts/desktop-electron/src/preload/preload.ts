import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  ping: () => ipcRenderer.invoke('ping'),
  getAppVersion: () => '0.1.0',
  getSystemStats: () => ipcRenderer.invoke('get-system-stats'),
});
