// Upstream repositories and where their component sources live.
export const sources = {
  shadcn: {
    repo: "shadcn-ui/ui",
    license: "MIT",
    ui: "apps/v4/registry/bases/radix/ui",
    docs: (n) => `https://ui.shadcn.com/docs/components/${n}`,
  },
  elevenlabs: {
    repo: "elevenlabs/ui",
    license: "MIT",
    ui: "apps/www/registry/elevenlabs-ui/ui",
    registry: "apps/www/registry/registry-ui.ts",
    docs: (n) => `https://ui.elevenlabs.io/docs/components/${n}`,
  },
  rnr: {
    repo: "founded-labs/react-native-reusables",
    license: "MIT",
    ui: "packages/registry/src/uniwind/components/ui",
    docs: (n) => `https://reactnativereusables.com/docs/components/${n}`,
  },
}
