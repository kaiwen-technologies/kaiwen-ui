#!/usr/bin/env node
import { run } from "./cli.ts"
import { CliError } from "./project.ts"

const args = process.argv.slice(2)
try {
  const { code, data, text, json } = await run(args)
  process.stdout.write(`${json ? JSON.stringify(data, null, 2) : text.trimEnd()}\n`)
  process.exitCode = code
} catch (error) {
  const known = error instanceof CliError
  const message = known ? error.message : `Unexpected error: ${(error as Error).stack ?? String(error)}`
  if (args.includes("--json") || args.join(" ").includes("--format json"))
    process.stdout.write(`${JSON.stringify({ error: message }, null, 2)}\n`)
  else process.stderr.write(`${message}\n`)
  process.exitCode = known ? 2 : 70
}
