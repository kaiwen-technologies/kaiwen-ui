import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// Relative paths, because the built page is opened from disk.
export default defineConfig({ base: "./", plugins: [react(), tailwindcss()], clearScreen: false, server: { port: 5173, strictPort: true } })
