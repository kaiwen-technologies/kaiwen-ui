// Starts Vite and Electron together, and stops Vite when the window closes.
import { spawn } from "node:child_process"
import electron from "electron"
import { createServer } from "vite"

const server = await createServer()
await server.listen()
const child = spawn(electron, ["."], {
  stdio: "inherit",
  env: { ...process.env, ELECTRON_DEV_URL: server.resolvedUrls.local[0] },
})
child.on("exit", async (code) => {
  await server.close()
  process.exit(code ?? 0)
})
