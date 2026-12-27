// tsc does not copy stylesheets; run from a package directory after the TypeScript build.
import { cpSync } from "node:fs"
cpSync("src/styles", "dist/styles", { recursive: true })
