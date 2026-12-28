const { getDefaultConfig } = require("expo/metro-config")
const { withUniwindConfig } = require("uniwind/metro")
const { withStorybook } = require("@storybook/react-native/metro/withStorybook")

const config = getDefaultConfig(__dirname)
// Use the TypeScript sources of the workspace packages instead of their builds.
config.resolver.unstable_conditionNames = [
  "source",
  ...(config.resolver.unstable_conditionNames ?? ["require"]),
]
// Without Storybook its code is replaced by a stub.
const enabled = process.env.EXPO_PUBLIC_STORYBOOK === "true"
module.exports = withUniwindConfig(withStorybook(config, { enabled }), {
  cssEntryFile: "./src/global.css",
  dtsFile: "./src/uniwind.d.ts",
})
