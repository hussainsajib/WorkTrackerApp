const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('widgetApi', {
  onState: (cb) => ipcRenderer.on('widget:state', (_e, state) => cb(state)),
  toggle: () => ipcRenderer.invoke('widget:toggle'),
  open: () => ipcRenderer.invoke('widget:open'),
  dragStart: () => ipcRenderer.invoke('widget:dragStart'),
  dragMove: (dx, dy) => ipcRenderer.invoke('widget:dragMove', { dx, dy }),
  dragEnd: () => ipcRenderer.invoke('widget:dragEnd'),
});
