import { preset } from "@kaiwen-ui/design-lint"
import prettier from "eslint-config-prettier"
import hooks from "eslint-plugin-react-hooks"
import globals from "globals"
import ts from "typescript-eslint"

const upstream = [
  "packages/web/src/ui/**",
  "packages/web/src/audio/{waveform,live-waveform,bar-visualizer,matrix,orb,audio-player,scrub-bar,transcript-viewer,voice-button}.tsx",
  "packages/web/src/audio/use-transcript-viewer.ts",
  "packages/web/src/ai/response.tsx",
  "packages/native/src/ui/**",
]
// Component sources are where the tokens become pixels, so scale rules target code that uses them.
const dom = [
  "packages/{web,desktop,inspector,templates,examples}/src/**/*.tsx",
  "apps/{docs,storybook,desktop}/**/*.tsx",
  "starters/*/src/**/*.tsx",
]

export default ts.config(
  {
    ignores: [
      "**/dist/**",
      "**/dist-*/**",
      "**/node_modules/**",
      "**/*.generated.*",
      "**/generated/**",
      "**/.expo/**",
      "**/storybook-static/**",
      "**/target/**",
      "**/out/**",
      "**/public/**",
      "**/*.d.ts",
      "apps/mobile/.rnstorybook/storybook.requires.ts",
      "test-results/**",
      "playwright-report/**",
      ".turbo/**",
    ],
  },
  ...ts.configs.recommended,
  {
    plugins: { "react-hooks": hooks },
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { fixStyle: "inline-type-imports", disallowTypeAnnotations: false },
      ],
      "no-console": "off",
    },
  },
  {
    files: [
      "**/*.cjs",
      "apps/mobile/*.js",
      "packages/cli/templates/expo/*.js",
      "packages/native/jest.setup.ts",
    ],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  { files: ["apps/mobile/src/App.tsx"], rules: { "@typescript-eslint/no-require-imports": "off" } },
  preset("web", { "density-height": "off" }, dom),
  preset("native", {}, ["packages/native/src/**/*.tsx", "apps/mobile/src/**/*.tsx"]),
  preset("semantic", {}, ["packages/{templates,examples}/src/**/*.tsx", "starters/*/src/**/*.tsx"]),
  // Imported components keep upstream structure to stay comparable; accessibility and platform rules still apply.
  {
    files: upstream,
    rules: Object.fromEntries([
      ...[
        "spacing-scale",
        "type-scale",
        "radius-scale",
        "motion-tokens",
        "no-dark-colors",
        "icon-size",
        "density-height",
        "logical-direction",
        "shadow-tokens",
      ].map((r) => [`kaiwen/${r}`, "off"]),
      ["@typescript-eslint/no-explicit-any", "off"],
      ["react-hooks/exhaustive-deps", "off"],
    ]),
  },
  {
    files: ["packages/{web,native}/src/ui/**"],
    rules: { "kaiwen/form-label": "off", "kaiwen/dialog-title": "off", "kaiwen/icon-button-name": "off" },
  },
  // The sender color is derived from --primary, so it follows the theme.
  { files: ["packages/web/src/ui/bubble.tsx"], rules: { "kaiwen/no-hardcoded-colors": "off" } },
  {
    files: ["**/*.test.{ts,tsx}", "**/test/**"],
    rules: {
      "kaiwen/semantic-id": "off",
      "kaiwen/semantic-sensitive": "off",
      "kaiwen/form-label": "off",
      "kaiwen/icon-button-name": "off",
      "kaiwen/no-hardcoded-colors": "off",
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  prettier,
)
