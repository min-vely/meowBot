const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('meow', {
  onMrEvent: (cb) => ipcRenderer.on('mr-event', (_e, ev) => cb(ev)),
  onStatus: (cb) => ipcRenderer.on('status', (_e, s) => cb(s)),
  onSetChar: (cb) => ipcRenderer.on('set-char', (_e, c) => cb(c)),
  onSetBubble: (cb) => ipcRenderer.on('set-bubble', (_e, s) => cb(s)),
  onSetYarn: (cb) => ipcRenderer.on('set-yarn', (_e, c) => cb(c)),
  setYarnColor: (hex) => ipcRenderer.send('yarn-color', hex),
  onClearBubbles: (cb) => ipcRenderer.on('clear-bubbles', () => cb()),
  onForcePose: (cb) => ipcRenderer.on('force-pose', (_e, p) => cb(p)),
  onGoodbye: (cb) => ipcRenderer.on('goodbye', () => cb()),
  goodbyeDone: () => ipcRenderer.send('goodbye-done'),
  dragStart: (grab) => ipcRenderer.send('drag-start', grab),
  dragMove: (dx, dy) => ipcRenderer.send('drag-move', { dx, dy }),
  dragEnd: () => ipcRenderer.send('drag-end'),
  openUrl: (url) => ipcRenderer.send('open-url', url),
  contextMenu: () => ipcRenderer.send('context-menu'),
  setIgnoreMouse: (ignore) => ipcRenderer.send('set-ignore-mouse', ignore),
  getGeom: () => ipcRenderer.invoke('get-geom'),
  getCursor: () => ipcRenderer.invoke('get-cursor'),
  getInfo: () => ipcRenderer.invoke('get-info'),
});
