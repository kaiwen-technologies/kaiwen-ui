import { createRequire } from "node:module"
import { defineConfig } from "vitest/config"

const conditions = ["source"]
// Loading Lucide as one bundled file instead of thousands of modules cuts most of the import time.
const lucide = createRequire(new URL("packages/web/package.json", import.meta.url)).resolve("lucide-react")
const node = (name: string) => ({
  resolve: { conditions },
  ssr: { resolve: { conditions } },
  test: { name, root: `packages/${name}`, environment: "node" as const, include: ["src/**/*.test.ts"] },
})
const dom = (name: string) => ({
  resolve: { conditions, dedupe: ["react", "react-dom"], alias: { "lucide-react": lucide } },
  test: {
    name,
    root: `packages/${name}`,
    environment: "jsdom" as const,
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["../../scripts/test-setup.ts"],
    css: false,
  },
})

export default defineConfig({
  test: {
    projects: [
      ...["tokens", "manifest", "design-lint", "cli", "mcp"].map(node),
      ...["core", "semantic", "web", "desktop", "inspector", "templates", "examples"].map(dom),
    ],
  },
})
