import type { StorybookConfig } from "@storybook/react-native"

const main: StorybookConfig = {
  stories: ["../src/stories/**/*.stories.?(ts|tsx)"],
  addons: [],
  framework: "@storybook/react-native",
}
export default main
