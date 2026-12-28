import { defineConfig, devices } from "@playwright/test"

// Tests run against the built site: pnpm --filter @kaiwen-ui/docs build
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 3 : 6,
  reporter: [["line"], ["html", { open: "never" }]],
  // Pictures depend on the operating system's fonts, so they are not in the repository. CI makes them from the target branch.
  snapshotPathTemplate: ".visual/{arg}{ext}",
  expect: { timeout: 15_000 },
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://localhost:4100",
    locale: "en-US",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "node scripts/serve.mjs apps/docs/dist 4100",
      port: 4100,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "node scripts/serve.mjs apps/storybook/dist 4102",
      port: 4102,
      reuseExistingServer: !process.env.CI,
    },
  ],
  projects: [
    { name: "site", testMatch: /(site|studio|lab)\.spec\.ts/ },
    { name: "catalog", testMatch: /catalog\.spec\.ts/ },
    { name: "storybook", testMatch: /storybook\.spec\.ts/, use: { trace: "off" } },
    { name: "visual", testMatch: /visual\.spec\.ts/, use: { trace: "off" } },
  ],
})
