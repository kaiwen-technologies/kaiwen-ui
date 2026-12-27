const { app, BrowserWindow, ipcMain, session, shell } = require("electron")
const path = require("node:path")

const devUrl = process.env.ELECTRON_DEV_URL

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 480,
    minHeight: 360,
    show: false,
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  })
  const state = () => ({
    maximized: win.isMaximized(),
    fullscreen: win.isFullScreen(),
    focused: win.isFocused(),
  })
  const send = () => win.isDestroyed() || win.webContents.send("window:state", state())
  for (const event of ["maximize", "unmaximize", "enter-full-screen", "leave-full-screen", "focus", "blur"])
    win.on(event, send)
  win.once("ready-to-show", () => win.show())
  // The interface never navigates away; web links open in the browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) void shell.openExternal(url)
    return { action: "deny" }
  })
  win.webContents.on("will-navigate", (event, url) => {
    if (url !== win.webContents.getURL()) event.preventDefault()
  })
  void (devUrl ? win.loadURL(devUrl) : win.loadFile(path.join(__dirname, "../dist/index.html")))
}
const of = (event) => BrowserWindow.fromWebContents(event.sender)
ipcMain.handle("window:get-state", (e) => {
  const w = of(e)
  return { maximized: w.isMaximized(), fullscreen: w.isFullScreen(), focused: w.isFocused() }
})
ipcMain.handle("window:minimize", (e) => of(e).minimize())
ipcMain.handle("window:toggle-maximize", (e) => {
  const w = of(e)
  if (w.isMaximized()) w.unmaximize()
  else w.maximize()
})
ipcMain.handle("window:close", (e) => of(e).close())

app.whenReady().then(() => {
  // Only the microphone is available, and only after a user action asks for it.
  session.defaultSession.setPermissionRequestHandler((_contents, permission, callback) =>
    callback(permission === "media"),
  )
  createWindow()
  app.on("activate", () => BrowserWindow.getAllWindows().length || createWindow())
})
app.on("window-all-closed", () => process.platform !== "darwin" && app.quit())
