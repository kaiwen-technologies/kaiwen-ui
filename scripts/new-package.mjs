// Writes package.json/tsconfig for each workspace package so metadata stays uniform.
import { writeFileSync, existsSync, readFileSync, mkdirSync } from "node:fs"
const R = "react"
const peerReact = { react: ">=19" }
const defs = {
  tokens: {
    name: "@kaiwen/ui-tokens",
    d: "Platform-independent design tokens and theme engine.",
    node: true,
  },
  core: {
    name: "@kaiwen/ui-core",
    d: "Shared localization, formatting and platform-independent state for Kaiwen UI.",
    deps: { "intl-messageformat": "^13.0.0" },
    peer: peerReact,
  },
  web: {
    name: "@kaiwen/ui",
    d: "Kaiwen UI components for React web and desktop webviews.",
    ws: ["tokens", "core"],
    peer: { ...peerReact, "react-dom": ">=19" },
    css: true,
    deps: {
      "@base-ui/react": "^1.10.0",
      "@shadcn/react": "^0.3.1",
      "class-variance-authority": "^0.7.1",
      clsx: "^2.1.1",
      cmdk: "^1.1.1",
      "embla-carousel-react": "^8.6.0",
      "input-otp": "^1.5.0",
      "lucide-react": "catalog:",
      motion: "^15.0.3",
      "radix-ui": "^1.10.0",
      "react-day-picker": "^10.0.3",
      "react-hook-form": "^7.94.0",
      "react-resizable-panels": "^4.28.1",
      recharts: "^3.11.3",
      sonner: "^2.0.8",
      "tailwind-merge": "^3.5.0",
      "tw-animate-css": "^1.5.0",
      "use-stick-to-bottom": "^1.1.6",
      vaul: "^1.1.2",
      "@tanstack/react-table": "^8.21.3",
      "@tanstack/react-virtual": "^3.15.4",
      streamdown: "^2.8.4",
    },
  },
  desktop: {
    name: "@kaiwen/ui-desktop",
    d: "Desktop workspace components and window adapters for Kaiwen UI.",
    ws: ["core", "web"],
    peer: { ...peerReact, "react-dom": ">=19" },
    deps: { "lucide-react": "catalog:", "@tanstack/react-virtual": "^3.15.4" },
  },
  semantic: {
    name: "@kaiwen/ui-semantic",
    d: "Optional semantic application tree, runtime tree and action registry.",
    peer: peerReact,
  },
  inspector: {
    name: "@kaiwen/ui-inspector",
    d: "Optional developer inspector for Kaiwen UI semantic applications.",
    ws: ["web", "semantic", "tokens", "manifest", "core"],
    peer: { ...peerReact, "react-dom": ">=19" },
    deps: { "lucide-react": "catalog:" },
  },
  manifest: {
    name: "@kaiwen/ui-manifest",
    d: "Component Intelligence: the generated catalog of Kaiwen UI.",
    node: true,
  },
  "design-lint": {
    name: "@kaiwen/ui-design-lint",
    d: "ESLint plugin and presets enforcing the Kaiwen UI design system.",
    node: true,
    peer: { eslint: ">=9" },
  },
  cli: {
    name: "@kaiwen/ui-cli",
    d: "The kaiwen command line interface.",
    node: true,
    ws: ["manifest", "tokens", "semantic", "design-lint"],
    bin: { kaiwen: "./dist/index.js" },
  },
  mcp: {
    name: "@kaiwen/ui-mcp",
    d: "Read-only MCP server for discovering Kaiwen UI.",
    node: true,
    ws: ["manifest", "tokens"],
    bin: { "kaiwen-ui-mcp": "./dist/index.js" },
    deps: { "@modelcontextprotocol/sdk": "^1.32.3", zod: "catalog:" },
  },
  templates: {
    name: "@kaiwen/ui-templates",
    d: "Blocks, layouts and page templates composed from Kaiwen UI.",
    ws: ["web", "desktop", "core", "tokens"],
    peer: { ...peerReact, "react-dom": ">=19" },
    deps: { "lucide-react": "catalog:" },
  },
}
const names = Object.fromEntries(Object.entries(defs).map(([k, v]) => [k, v.name]))
const only = process.argv.slice(2)
for (const [dir, p] of Object.entries(defs)) {
  if (only.length && !only.includes(dir)) continue
  const root = `packages/${dir}`
  mkdirSync(`${root}/src`, { recursive: true })
  const prev = existsSync(`${root}/package.json`)
    ? JSON.parse(readFileSync(`${root}/package.json`, "utf8"))
    : {}
  const dev = {
    typescript: "catalog:",
    ...(p.node ? { "@types/node": "^22.16.0" } : {}),
    ...(p.peer?.react ? { react: "catalog:", "@types/react": "catalog:" } : {}),
    ...(p.peer?.["react-dom"] ? { "react-dom": "catalog:", "@types/react-dom": "catalog:" } : {}),
  }
  const pkg = {
    name: p.name,
    version: prev.version ?? "0.1.0",
    description: p.d,
    license: "MIT",
    type: "module",
    repository: {
      type: "git",
      url: "git+https://github.com/kaiwen-technologies/kaiwen-ui.git",
      directory: root,
    },
    keywords: ["kaiwen-ui", "design-system", R, "components"],
    sideEffects: p.css ? ["**/*.css"] : false,
    files: ["dist", "src", "!src/**/*.test.*", ...(p.extraFiles ?? [])],
    ...(p.bin ? { bin: p.bin } : {}),
    exports: prev.exports ?? {
      ".": { source: "./src/index.ts", types: "./dist/index.d.ts", default: "./dist/index.js" },
    },
    publishConfig: { access: "public" },
    scripts: prev.scripts ?? { build: "tsc -p tsconfig.build.json", typecheck: "tsc" },
    dependencies: {
      ...Object.fromEntries((p.ws ?? []).map((w) => [names[w], "workspace:^"])),
      ...(p.deps ?? {}),
      ...prev.dependencies,
    },
    peerDependencies: p.peer ?? {},
    ...(prev.peerDependenciesMeta ? { peerDependenciesMeta: prev.peerDependenciesMeta } : {}),
    devDependencies: { ...dev, ...prev.devDependencies },
  }
  for (const k of ["dependencies", "peerDependencies"]) if (!Object.keys(pkg[k]).length) delete pkg[k]
  writeFileSync(`${root}/package.json`, JSON.stringify(pkg, null, 2) + "\n")
  writeFileSync(
    `${root}/tsconfig.json`,
    JSON.stringify(
      {
        extends: "../../tsconfig.base.json",
        compilerOptions: p.node ? { types: ["node"] } : {},
        include: ["src"],
      },
      null,
      2,
    ) + "\n",
  )
  writeFileSync(
    `${root}/tsconfig.build.json`,
    JSON.stringify(
      {
        extends: "./tsconfig.json",
        compilerOptions: {
          noEmit: false,
          declaration: true,
          outDir: "dist",
          rootDir: "src",
          customConditions: [],
        },
        exclude: ["src/**/*.test.*"],
      },
      null,
      2,
    ) + "\n",
  )
}
