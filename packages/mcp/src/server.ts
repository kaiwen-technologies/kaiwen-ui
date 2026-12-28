import {
  docs,
  getItem,
  listItems,
  manifest,
  registryCommand,
  registryUrl,
  searchItems,
  starters,
  upstreamCoverage,
  type ManifestItem,
} from "@kaiwen/ui-manifest"
import {
  contrastReport,
  darkColors,
  defaultTheme,
  densities,
  durations,
  elevation,
  fontSizes,
  iconSizes,
  iconStroke,
  lightColors,
  radii,
  resolveTheme,
  spacing,
  themeToCss,
  themeToNativeSource,
  themeToTypeScript,
  validateTheme,
  type ThemeConfig,
} from "@kaiwen/ui-tokens"
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"

const kind = z.enum(["component", "block", "layout", "template", "hook", "adapter", "utility"])
const platform = z.enum(["web", "desktop", "ios", "android"])
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
const json = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data, null, 1) }],
})
const text = (value: string) => ({ content: [{ type: "text" as const, text: value }] })
const fail = (message: string) => ({ isError: true, content: [{ type: "text" as const, text: message }] })
const brief = (i: ManifestItem) => ({
  id: i.id,
  name: i.name,
  kind: i.kind,
  category: i.category,
  platforms: i.platforms,
  description: i.description,
})
const install = (i: ManifestItem) => ({
  package: i.install,
  ...(i.registry && {
    source: registryCommand(i.id),
    sourceSetup: `components.json: "registries": { "@kaiwen": "${registryUrl}" }`,
  }),
})

/**
 * Read-only access to library information that ships with this package. It has no file, network, shell
 * or runtime access. Running applications are only reachable through a bridge they create themselves.
 */
export function createServer() {
  const server = new McpServer(
    { name: "kaiwen-ui", version: manifest.version },
    {
      instructions:
        "Kaiwen UI is a React and React Native design system. Search before writing custom UI, read an item for its props and example, and read the design-rules guide before styling. Ids that start with native/ are for React Native.",
    },
  )

  server.registerTool(
    "search",
    {
      title: "Search the library",
      description:
        "Finds components, blocks, layouts and templates by words, in English or by Turkish title.",
      inputSchema: {
        query: z.string().min(1).max(200),
        kind: kind.optional(),
        platform: platform.optional(),
        limit: z.number().int().min(1).max(50).default(15),
      },
      annotations: readOnly,
    },
    ({ query, limit, ...filter }) => json(searchItems(query, filter, limit).map(brief)),
  )
  server.registerTool(
    "list",
    {
      title: "List library items",
      description:
        "Lists items of one kind. Without a category it returns the categories and their sizes when there are more than 80 items.",
      inputSchema: { kind, platform: platform.optional(), category: z.string().max(60).optional() },
      annotations: readOnly,
    },
    (filter) => {
      const items = listItems(filter)
      if (items.length <= 80) return json(items.map(brief))
      return json({
        total: items.length,
        categories: Object.fromEntries(
          Object.entries(Object.groupBy(items, (i) => i.category)).map(([k, v]) => [k, v!.length]),
        ),
        hint: "Pass a category to list its items.",
      })
    },
  )
  server.registerTool(
    "get_item",
    {
      title: "Read one item",
      description: "Props, variants, example, accessibility notes, dependencies and install commands.",
      inputSchema: {
        id: z.string().min(1).max(120).describe("For example button, native/button or template/ai-chat"),
      },
      annotations: readOnly,
    },
    ({ id }) => {
      const item = getItem(id)
      if (!item)
        return fail(
          `There is no "${id}". Similar: ${
            searchItems(id, {}, 5)
              .map((i) => i.id)
              .join(", ") || "none"
          }.`,
        )
      const { file, install: _, registry: _registry, ...rest } = item
      return json({ ...rest, install: install(item), sourceFile: file })
    },
  )
  server.registerTool(
    "get_guide",
    {
      title: "Read a guide",
      description: `Design rules, theming, localization, semantic API, linter and more. Guides: ${docs.map((d) => d.id).join(", ")}.`,
      inputSchema: { id: z.enum(docs.map((d) => d.id) as [string, ...string[]]) },
      annotations: readOnly,
    },
    ({ id }) => {
      const d = docs.find((g) => g.id === id)!
      return text(`# ${d.title}\n\n${d.body}`)
    },
  )
  server.registerTool(
    "get_tokens",
    {
      title: "Read design tokens",
      description:
        "Colors for both modes, sizes per density, type, spacing, radii, motion, elevation and icon sizes.",
      inputSchema: {},
      annotations: readOnly,
    },
    () =>
      json({
        colors: { light: lightColors, dark: darkColors },
        densities,
        fontSizes,
        spacing,
        radii,
        durations,
        elevation,
        iconSizes,
        iconStroke,
      }),
  )
  server.registerTool(
    "validate_theme",
    {
      title: "Check a theme",
      description: "Reports structural errors and contrast problems of a Kaiwen theme, and can convert it.",
      inputSchema: {
        theme: z
          .record(z.string(), z.unknown())
          .optional()
          .describe("Theme JSON. The default theme when omitted."),
        format: z.enum(["css", "native", "typescript"]).optional(),
      },
      annotations: readOnly,
    },
    ({ theme = { ...defaultTheme }, format }) => {
      const issues = validateTheme(theme)
      if (issues.some((i) => i.severity === "error")) return json({ valid: false, issues })
      const config = theme as unknown as ThemeConfig
      const contrast = (["light", "dark"] as const).flatMap((mode) =>
        contrastReport(resolveTheme(config, { mode }))
          .filter((c) => !c.passes)
          .map((c) => ({ mode, ...c })),
      )
      return json({
        valid: true,
        issues,
        contrast,
        ...(format && {
          output: { css: themeToCss, native: themeToNativeSource, typescript: themeToTypeScript }[format](
            config,
          ),
        }),
      })
    },
  )
  server.registerTool(
    "list_starters",
    {
      title: "List project starters",
      description: "Runnable project presets with the command that creates each one.",
      inputSchema: {},
      annotations: readOnly,
    },
    () =>
      json(
        starters.map((s) => ({
          id: s.id,
          title: s.title[0],
          description: s.description[0],
          platforms: s.platforms,
          commands: s.platforms.map(
            (p) => `npx @kaiwen/ui-cli create my-app --platform ${p} --starter ${s.id}`,
          ),
        })),
      ),
  )
  server.registerTool(
    "get_coverage",
    {
      title: "Read upstream coverage",
      description:
        "How many shadcn/ui, ElevenLabs UI and React Native Reusables items are adapted, merged, covered or excluded.",
      inputSchema: {},
      annotations: readOnly,
    },
    () =>
      json({
        components: upstreamCoverage("component"),
        blocks: upstreamCoverage("block"),
        hooks: upstreamCoverage("hook"),
      }),
  )

  for (const d of docs)
    server.registerResource(
      d.id,
      `kaiwen://guides/${d.id}`,
      { title: d.title, description: d.description, mimeType: "text/markdown" },
      (uri) => ({
        contents: [{ uri: uri.href, mimeType: "text/markdown", text: `# ${d.title}\n\n${d.body}` }],
      }),
    )
  server.registerResource(
    "item",
    new ResourceTemplate("kaiwen://items/{+id}", { list: undefined }),
    { title: "Library item", mimeType: "application/json" },
    (uri, { id }) => {
      const item = getItem(decodeURIComponent(String(id)))
      if (!item) throw new Error(`Unknown item ${String(id)}`)
      return {
        contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(item, null, 1) }],
      }
    },
  )
  return server
}
