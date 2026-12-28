import { spawnSync } from "node:child_process"
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from "node:fs"
import { basename, dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { getItem, manifest, starters, type StarterPlatform } from "@kaiwen-ui/manifest"
import { CliError, presetFor, type PackageJson } from "./project.ts"

const templates = fileURLToPath(new URL("../templates/", import.meta.url))
export const platforms: StarterPlatform[] = ["web", "tauri", "electron", "expo"]
export interface CreateOptions {
  directory: string
  platform?: string
  starter?: string
  semantic?: boolean
  install?: boolean
  packageManager?: "npm" | "pnpm" | "yarn" | "bun"
  /** Folder with packed Kaiwen tarballs, to use instead of the npm registry. */
  packages?: string
}
const icons: Record<string, string> = {
  authentication: "LockIcon",
  productivity: "NotebookPenIcon",
  ai: "BotIcon",
  audio: "AudioLinesIcon",
  developer: "TerminalIcon",
  administration: "UsersIcon",
}
/** Icons for pages, so that neighbours in the navigation differ. */
const pageIcons: Record<string, string> = {
  "notes-workspace": "NotebookPenIcon",
  "task-manager": "ListTodoIcon",
  calendar: "CalendarIcon",
  "file-manager": "FolderIcon",
  "document-editor": "FileTextIcon",
  "markdown-editor": "HashIcon",
  "diff-review": "GitCompareIcon",
  "ai-chat": "MessageSquareIcon",
  "conversation-history": "HistoryIcon",
  "model-manager": "CpuIcon",
  "ai-provider-settings": "PlugIcon",
  "multi-agent-workspace": "WorkflowIcon",
  "agent-monitor": "ActivityIcon",
  "agent-approval-center": "ShieldCheckIcon",
  "tool-execution-history": "WrenchIcon",
  "voice-recorder": "MicIcon",
  "audio-player": "PlayIcon",
  "transcription-studio": "CaptionsIcon",
  "audio-device-configuration": "HeadphonesIcon",
  "code-editor": "CodeIcon",
  "api-client": "SendIcon",
  "log-viewer": "ScrollTextIcon",
  "build-monitor": "HammerIcon",
  "admin-dashboard": "LayoutDashboardIcon",
  "user-management": "UsersIcon",
  "roles-and-permissions": "KeyRoundIcon",
  "audit-logs": "ScrollTextIcon",
  "mobile-chat": "MessageSquareIcon",
  "mobile-voice-chat": "MicIcon",
  "mobile-recorder": "MicIcon",
  "mobile-audio-player": "PlayIcon",
  "mobile-transcription": "CaptionsIcon",
  "mobile-task-manager": "ListTodoIcon",
  "mobile-notes": "NotebookPenIcon",
  "mobile-calendar": "CalendarIcon",
}
const iconOf = (id: string, category: string) => pageIcons[id] ?? icons[category] ?? "FileIcon"
const templateOf = (id: string) => getItem(id)!
const list = (names: string[]) => [...new Set(names)].sort().join(", ")

function pagesSource(ids: string[]) {
  const pages = ids.map((id) => ({ id, item: templateOf(`template/${id}`) }))
  return `import type { useT } from "@kaiwen-ui/core"
${pages.length ? 'import { getTemplate } from "@kaiwen-ui/templates"\n' : ""}import { ${list(["HouseIcon", "SettingsIcon", ...pages.map((p) => iconOf(p.id, p.item.category))])}, type LucideIcon } from "lucide-react"
import * as React from "react"

export interface Page {
  id: string
  label: (t: ReturnType<typeof useT>) => string
  icon: LucideIcon
  footer?: boolean
  component: React.ComponentType
}
${
  pages.length
    ? `/** Complete screens with example data from the Kaiwen template library. Each one loads when it is opened. */
const screen = (id: string) => React.lazy(getTemplate(id)!.load)
`
    : ""
}
export const pages: Page[] = [
  { id: "home", label: (t) => t("app.home"), icon: HouseIcon, component: React.lazy(() => import("./home")) },
${pages.map((p) => `  { id: "${p.id}", label: (t) => t("page.${p.id}"), icon: ${iconOf(p.id, p.item.category)}, component: screen("${p.id}") },\n`).join("")}  { id: "settings", label: (t) => t("app.settings"), icon: SettingsIcon, footer: true, component: React.lazy(() => import("./settings")) },
]
`
}
function mobilePagesSource(ids: string[]) {
  const pages = ids.map((id) => ({ id, item: templateOf(`native/template/${id}`) }))
  return `import type { useT } from "@kaiwen-ui/core"
${pages.length ? 'import { screens } from "@kaiwen-ui/native/templates"\n' : ""}import { ${list(["HouseIcon", "SettingsIcon", ...pages.map((p) => iconOf(p.id, p.item.category))])}, type LucideIcon } from "lucide-react-native"
import type * as React from "react"
import { Home } from "./home"
import { Settings } from "./settings"

export interface Page {
  id: string
  label: (t: ReturnType<typeof useT>) => string
  icon: LucideIcon
  component: React.ComponentType
}
export const pages: Page[] = [
  { id: "home", label: (t) => t("app.home"), icon: HouseIcon, component: Home },
${pages.map((p) => `  { id: "${p.id}", label: (t) => t("page.${p.id}"), icon: ${iconOf(p.id, p.item.category)}, component: screens["${p.id}"] },\n`).join("")}  { id: "settings", label: (t) => t("app.settings"), icon: SettingsIcon, component: Settings },
]
`
}
/** Puts the page names next to the other messages. */
function addMessages(source: string, ids: string[], native: boolean) {
  const lines = (tr: boolean) =>
    ids
      .map((id) => {
        const i = templateOf(`${native ? "native/" : ""}template/${id}`)
        return `    "page.${id}": ${JSON.stringify(tr ? i.titleTr : i.name)},\n`
      })
      .join("")
  let block = 0
  return source.replace(/^  \},$/gm, (end) => lines(block++ === 1) + end)
}
const own = (names: string[], packages: string | undefined, target: string): Record<string, string> =>
  Object.fromEntries(
    names.map((n) => {
      const file =
        packages &&
        readdirSync(packages).find(
          (f) => f.startsWith(`${n.slice(1).replace("/", "-")}-${manifest.version}`) && f.endsWith(".tgz"),
        )
      if (packages && !file) throw new CliError(`${packages} has no tarball for ${n}.`)
      return [
        n,
        file
          ? `file:${relative(target, resolve(packages!, file)).replaceAll("\\", "/")}`
          : `^${manifest.version}`,
      ]
    }),
  )

export function create(options: CreateOptions): {
  directory: string
  platform: StarterPlatform
  starter: string
  files: string[]
  next: string[]
  installed: boolean
} {
  const {
    directory,
    starter: starterId = "minimal",
    semantic = false,
    install = false,
    packageManager = "npm",
  } = options
  const starter = starters.find((s) => s.id === starterId)
  if (!starter)
    throw new CliError(`Unknown starter "${starterId}". Available: ${starters.map((s) => s.id).join(", ")}.`)
  const platform = (options.platform ?? starter.platforms[0]) as StarterPlatform
  if (!platforms.includes(platform))
    throw new CliError(`Unknown platform "${platform}". Available: ${platforms.join(", ")}.`)
  if (!starter.platforms.includes(platform))
    throw new CliError(`Starter "${starterId}" supports ${starter.platforms.join(", ")}, not ${platform}.`)
  const native = platform === "expo"
  if (semantic && native)
    throw new CliError(
      "The semantic option uses the web inspector. For Expo, run `kaiwen semantic init` inside the project.",
    )
  const target = resolve(directory)
  if (
    existsSync(target) &&
    (!statSync(target).isDirectory() || readdirSync(target).some((f) => f !== ".git"))
  )
    throw new CliError(`${target} already exists and is not empty.`)
  const name = basename(target)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[._-]+|[._-]+$/g, "")
  if (!name) throw new CliError(`"${basename(target)}" cannot be used as a package name.`)
  const title = name
    .split(/[-_.]+/)
    .map((w) => w[0]!.toUpperCase() + w.slice(1))
    .join(" ")
  const crate = /^\d/.test(name) ? `app-${name.replaceAll(".", "-")}` : name.replaceAll(".", "-")
  const words: Record<string, string> = {
    __NAME__: name,
    __TITLE__: title,
    __CRATE__: crate,
    __IDENT__: crate.replace(/[^a-z0-9]/g, ""),
    __PRESET__: presetFor(platform),
  }
  const pageIds = native ? (starter.mobilePages ?? []) : starter.pages

  mkdirSync(target, { recursive: true })
  for (const layer of native ? ["expo"] : ["shared", platform, ...(semantic ? ["semantic"] : [])])
    cpSync(join(templates, layer), target, { recursive: true })
  renameSync(join(target, "gitignore"), join(target, ".gitignore"))
  if (native) cpSync(join(templates, "shared/eslint.config.js"), join(target, "eslint.config.js"))
  const files: string[] = []
  const visit = (dir: string) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f)
      if (statSync(p).isDirectory()) visit(p)
      else {
        files.push(relative(target, p).replaceAll("\\", "/"))
        const text = readFileSync(p, "utf8")
        const next = text.replace(/__(?:NAME|TITLE|CRATE|IDENT|PRESET)__/g, (w) => words[w]!)
        if (next !== text) writeFileSync(p, next)
      }
    }
  }
  visit(target)
  const put = (file: string, text: string) => {
    mkdirSync(dirname(join(target, file)), { recursive: true })
    writeFileSync(join(target, file), text)
    if (!files.includes(file)) files.push(file)
  }
  const get = (file: string) => readFileSync(join(target, file), "utf8")
  put(
    "src/messages.ts",
    pageIds.length ? addMessages(get("src/messages.ts"), pageIds, native) : get("src/messages.ts"),
  )
  put("src/pages.ts", native ? mobilePagesSource(pageIds) : pagesSource(pageIds))
  if (!native) {
    put(
      "src/main.tsx",
      semantic
        ? get("src/main.tsx")
            .replace("/*semantic-import*/", 'import { Semantics } from "./semantic"')
            .replace(
              "              <App />",
              "              <Semantics>\n                <App />\n              </Semantics>",
            )
        : get("src/main.tsx").replace("/*semantic-import*/\n", ""),
    )
    put(
      "src/app.tsx",
      semantic
        ? get("src/app.tsx")
            .replace("/*semantic-page-import*/", 'import { SemanticPage } from "@kaiwen-ui/semantic"')
            .replace(
              "            <Embedded>",
              "            <SemanticPage id={`page.${page.id}`} title={page.label(t)}>\n            <Embedded>",
            )
            .replace("            </Embedded>", "            </Embedded>\n            </SemanticPage>")
        : get("src/app.tsx").replace("/*semantic-page-import*/\n", ""),
    )
    if (semantic)
      put(
        "src/styles.css",
        get("src/styles.css").replace(
          "\n\nhtml",
          '\n@source "../node_modules/@kaiwen-ui/inspector/dist";\n\nhtml',
        ),
      )
  }
  const pkg = packageJson(name, platform, { semantic, packages: options.packages, target })
  put("package.json", `${JSON.stringify(pkg, null, 2)}\n`)
  // pnpm runs install scripts only for packages listed here.
  const builds =
    platform === "electron" ? "allowBuilds:\n  electron: true\n  electron-winstaller: false\n" : ""
  if (packageManager === "pnpm" && (options.packages || builds))
    put(
      "pnpm-workspace.yaml",
      !options.packages
        ? builds
        : `${builds}overrides:\n${Object.entries(own(allOwn, options.packages, target))
            .map(([n, v]) => `  "${n}": "${v}"`)
            .join("\n")}\n`,
    )
  const run = packageManager === "npm" ? "npm run" : packageManager
  put("README.md", readme({ title, platform, starter: starter.title[0], run, semantic }))
  if (install) {
    const result = spawnSync(packageManager, ["install"], {
      cwd: target,
      stdio: "inherit",
      shell: process.platform === "win32",
    })
    if (result.status !== 0)
      throw new CliError(`${packageManager} install failed. The project files are in ${target}.`)
  }
  return {
    directory: target,
    platform,
    starter: starter.id,
    files: files.sort(),
    installed: install,
    next: [
      `cd ${relative(process.cwd(), target) || "."}`,
      ...(install ? [] : [`${packageManager} install`]),
      `${run} ${platform === "tauri" ? "tauri dev" : platform === "expo" ? "start" : "dev"}`,
    ],
  }
}
const allOwn = [
  "@kaiwen-ui/web",
  "@kaiwen-ui/core",
  "@kaiwen-ui/tokens",
  "@kaiwen-ui/desktop",
  "@kaiwen-ui/templates",
  "@kaiwen-ui/semantic",
  "@kaiwen-ui/inspector",
  "@kaiwen-ui/native",
  "@kaiwen-ui/manifest",
  "@kaiwen-ui/design-lint",
]

function packageJson(
  name: string,
  platform: StarterPlatform,
  { semantic, packages, target }: { semantic: boolean; packages?: string; target: string },
): PackageJson {
  const native = platform === "expo"
  const names = native
    ? ["@kaiwen-ui/core", "@kaiwen-ui/native", "@kaiwen-ui/tokens"]
    : [
        "@kaiwen-ui/web",
        "@kaiwen-ui/core",
        "@kaiwen-ui/desktop",
        "@kaiwen-ui/templates",
        "@kaiwen-ui/tokens",
        ...(semantic ? ["@kaiwen-ui/inspector", "@kaiwen-ui/semantic"] : []),
      ]
  const base = { name, private: true, version: "0.1.0" }
  // Local tarballs depend on each other by version, so npm needs to be told where the others are.
  const local = packages ? { overrides: own(allOwn, packages, target) } : {}
  const quality = {
    ...own(["@kaiwen-ui/design-lint"], packages, target),
    eslint: "^10.17.0",
    typescript: "^6.0.3",
  }
  const sorted = (o: Record<string, string>) =>
    Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)))
  if (native)
    return {
      ...base,
      main: "index.ts",
      scripts: {
        start: "expo start",
        android: "expo start --android",
        ios: "expo start --ios",
        web: "expo start --web",
        build: "expo export",
        typecheck: "tsc --noEmit",
        lint: "eslint .",
      },
      dependencies: sorted({
        ...own(names, packages, target),
        "@expo/metro-runtime": "~58.0.19",
        expo: "~58.1.5",
        "expo-audio": "~58.0.12",
        "expo-document-picker": "~58.0.5",
        "expo-localization": "~58.0.5",
        "expo-sqlite": "~58.0.20",
        "expo-status-bar": "~58.0.6",
        "lucide-react-native": "^1.96.0",
        react: "19.3.0",
        "react-dom": "19.3.0",
        "react-native": "0.88.2",
        "react-native-gesture-handler": "~3.3.0",
        "react-native-reanimated": "4.7.1",
        "react-native-safe-area-context": "~5.11.1",
        "react-native-screens": "~4.31.0",
        "react-native-svg": "15.16.0",
        "react-native-web": "~0.21.4",
        "react-native-worklets": "0.13.3",
        tailwindcss: "^4.3.5",
        uniwind: "^1.14.1",
      }),
      devDependencies: sorted({ ...quality, "@types/react": "~19.3.0", "babel-preset-expo": "~58.0.32" }),
      ...local,
    }
  const scripts = {
    web: { dev: "vite", build: "tsc && vite build", preview: "vite preview" },
    tauri: { dev: "vite", build: "tsc && vite build", tauri: "tauri" },
    electron: {
      dev: "node electron/dev.mjs",
      build: "tsc && vite build",
      start: "npm run build && electron .",
      package: "npm run build && electron-builder --dir",
    },
  }[platform]!
  return {
    ...base,
    type: "module",
    ...(platform === "electron" && { main: "electron/main.cjs" }),
    scripts: { ...scripts, typecheck: "tsc", lint: "eslint ." },
    dependencies: sorted({
      ...own(names, packages, target),
      "lucide-react": "^1.96.0",
      react: "^19.3.0",
      "react-dom": "^19.3.0",
      ...(platform === "tauri" && { "@tauri-apps/api": "^2.13.0" }),
    }),
    devDependencies: sorted({
      ...quality,
      "@tailwindcss/vite": "^4.3.5",
      "@types/react": "^19.3.0",
      "@types/react-dom": "^19.3.0",
      "@vitejs/plugin-react": "^6.4.0",
      tailwindcss: "^4.3.5",
      vite: "^8.0.0",
      ...(platform === "tauri" && { "@tauri-apps/cli": "^2.13.1" }),
      ...(platform === "electron" && { electron: "^45.8.2", "electron-builder": "^26.18.0" }),
    }),
    ...(platform === "electron" && {
      build: {
        appId: `com.example.${name.replace(/[^a-z0-9]/g, "")}`,
        files: ["dist", "electron"],
        directories: { output: "release" },
      },
    }),
    ...local,
  }
}
function readme({
  title,
  platform,
  starter,
  run,
  semantic,
}: {
  title: string
  platform: StarterPlatform
  starter: string
  run: string
  semantic: boolean
}) {
  const commands: Record<StarterPlatform, [string, string][]> = {
    web: [
      ["dev", "Development server"],
      ["build", "Type check and production build in `dist`"],
      ["preview", "Serve the production build"],
    ],
    tauri: [
      ["tauri dev", "Desktop window with live reload"],
      ["tauri build", "Release executable"],
      ["dev", "Interface only, in a browser"],
    ],
    electron: [
      ["dev", "Desktop window with live reload"],
      ["start", "Production build in a window"],
      ["package", "Unpacked application in `release`"],
    ],
    expo: [
      ["start", "Development server for Expo Go or a development build"],
      ["android", "Open on an Android device or emulator"],
      ["ios", "Open in the iOS simulator (macOS)"],
      ["web", "Open in a browser"],
      ["build", "Export the bundles"],
    ],
  }
  const notes: Partial<Record<StarterPlatform, string>> = {
    tauri:
      "\nTauri needs Rust and the [system packages](https://tauri.app/start/prerequisites/). `src-tauri/icons` has a placeholder; `tauri icon <image>` creates yours. Set `bundle.active` to `true` in `src-tauri/tauri.conf.json` to build installers.\n",
    expo: "\nBuilding for iOS needs macOS with Xcode. Android needs the Android SDK.\n",
  }
  return `# ${title}

Made with [Kaiwen UI](https://github.com/kaiwen-technologies/kaiwen-ui), ${starter} starter.

| Command | What it does |
| --- | --- |
${[...commands[platform], ["typecheck", "Check types"], ["lint", "Check Kaiwen design rules"]].map(([c, d]) => `| \`${run} ${c}\` | ${d} |`).join("\n")}
${notes[platform] ?? ""}
## Where to change what

| File | Content |
| --- | --- |
| \`src/pages.ts\` | Navigation. Add your pages here. |
| \`src/home.tsx\` | Example page with saved data |
| \`src/theme.ts\` | Accent, radii, density, colors |
| \`src/messages.ts\` | English and Turkish text |
${platform === "expo" ? "| `src/storage.ts` | Saved preferences |\n" : "| `src/platform.ts` | Window controls and default density |\n"}${semantic ? "| `src/semantic.tsx` | Semantic registry and inspector, development only |\n" : ""}
Template pages show example data. Copy a page into your project before you connect it to real data:
\`npx shadcn@latest add @kaiwen-ui/page-<id>\`.
`
}
