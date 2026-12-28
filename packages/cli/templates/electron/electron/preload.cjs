const { contextBridge, ipcRenderer } = require("electron")

contextBridge.exposeInMainWorld("kaiwenWindow", {
  platform: process.platform,
  getState: () => ipcRenderer.invoke("window:get-state"),
  onState(listener) {
    const handler = (_event, state) => listener(state)
    ipcRenderer.on("window:state", handler)
    return () => ipcRenderer.off("window:state", handler)
  },
  minimize: () => ipcRenderer.invoke("window:minimize"),
  toggleMaximize: () => ipcRenderer.invoke("window:toggle-maximize"),
  close: () => ipcRenderer.invoke("window:close"),
})
