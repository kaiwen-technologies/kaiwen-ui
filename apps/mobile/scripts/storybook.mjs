// Starts Expo with on-device Storybook instead of the playground.
import { spawn } from "node:child_process"
spawn("expo", ["start", "--clear", ...process.argv.slice(2)], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, EXPO_PUBLIC_STORYBOOK: "true" },
}).on("exit", (code) => process.exit(code ?? 0))
