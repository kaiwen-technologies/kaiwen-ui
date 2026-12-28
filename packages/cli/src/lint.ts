import { join, relative } from "node:path"
import { ESLint, type Linter } from "eslint"
import { preset, presets, type PresetName } from "@kaiwen-ui/design-lint"
import { CliError, detectPlatform, findProject, presetFor, readConfig, readJson } from "./project.ts"

export interface LintOptions {
  cwd: string
  paths: string[]
  preset?: string
  fix?: boolean
  rules?: Linter.RulesRecord
}
export interface LintReport {
  preset: string
  files: number
  errors: number
  warnings: number
  fixable: number
  messages: {
    file: string
    line: number
    column: number
    rule: string | null
    severity: "error" | "warning"
    message: string
  }[]
}

export async function lint({ cwd, paths, preset: name, fix = false }: LintOptions): Promise<LintReport> {
  const project = findProject(cwd)
  const root = project?.root ?? cwd
  const config = readConfig(root)
  const chosen =
    name ??
    config.preset ??
    config.platform ??
    (project ? presetFor(detectPlatform(project.pkg)) : "recommended")
  if (!Object.hasOwn(presets, chosen))
    throw new CliError(`Unknown preset "${chosen}". Available: ${Object.keys(presets).join(", ")}.`)
  const messages =
    config.messages &&
    Object.fromEntries(
      Object.entries(config.messages).map(([locale, file]) => [
        locale,
        readJson<Record<string, string>>(join(root, file)),
      ]),
    )
  const overrides = { ...(messages && { "message-keys": ["error", { messages }] }), ...config.rules }
  const eslint = new ESLint({
    cwd: root,
    fix,
    overrideConfigFile: true,
    errorOnUnmatchedPattern: false,
    overrideConfig: [
      {
        ignores: [
          "**/dist/**",
          "**/out/**",
          "**/build/**",
          "**/release/**",
          "**/src-tauri/**",
          ...(config.ignore ?? []),
        ],
      },
      {
        ...preset(chosen as PresetName, overrides as never),
        linterOptions: { reportUnusedDisableDirectives: "off" },
      },
    ],
  })
  const results = await eslint.lintFiles(
    paths.length ? paths.map((p) => relative(root, join(cwd, p)).replaceAll("\\", "/") || ".") : ["."],
  )
  if (fix) await ESLint.outputFixes(results)
  // Disable comments for rules of the project's own ESLint setup are not our concern.
  const found = results.flatMap((r) =>
    r.messages
      .filter((m) => m.ruleId?.startsWith("kaiwen/") || m.fatal)
      .map((m) => ({
        file: relative(cwd, r.filePath).replaceAll("\\", "/"),
        line: m.line,
        column: m.column,
        rule: m.ruleId,
        severity: m.severity === 2 ? ("error" as const) : ("warning" as const),
        message: m.message,
        fixable: !!m.fix,
      })),
  )
  return {
    preset: chosen,
    files: results.length,
    errors: found.filter((m) => m.severity === "error").length,
    warnings: found.filter((m) => m.severity === "warning").length,
    fixable: found.filter((m) => m.fixable).length,
    messages: found.map(({ fixable: _, ...m }) => m),
  }
}
