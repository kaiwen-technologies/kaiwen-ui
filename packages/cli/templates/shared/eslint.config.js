import { preset } from "@kaiwen/ui-design-lint"

export default [
  { ignores: ["dist", "out", "release", "src-tauri", "node_modules"] },
  preset("__PRESET__", {}, ["src/**/*.tsx"]),
]
