import { defineConfig } from "vitest/config"

const conditions = ["source"]
const node = (name: string) => ({
  resolve: { conditions },
  ssr: { resolve: { conditions } },
  test: { name, root: `packages/${name}`, environment: "node" as const, include: ["src/**/*.test.ts"] },
})
const dom = (name: string) => ({
  resolve: { conditions, dedupe: ["react", "react-dom"] },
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
      ...["core", "semantic", "web", "desktop", "inspector", "templates"].map(dom),
    ],
  },
})
