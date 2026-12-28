import type { StorybookConfig } from "@storybook/react-vite"
import tailwindcss from "@tailwindcss/vite"

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../generated/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y"],
  staticDirs: ["../brand"],
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  // Controls come from the manifest, which reads the same types.
  typescript: { reactDocgen: false },
  viteFinal: (vite) => ({
    ...vite,
    plugins: [...(vite.plugins ?? []), tailwindcss()],
    // The packages' own source, so a change shows without a build.
    resolve: {
      ...vite.resolve,
      conditions: ["source", "module", "browser", "development|production"],
      dedupe: ["react", "react-dom"],
    },
    build: { ...vite.build, chunkSizeWarningLimit: 3000 },
  }),
}
export default config
