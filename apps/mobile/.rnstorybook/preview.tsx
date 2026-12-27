import type { Preview } from "@storybook/react-native"
import { View } from "react-native"
import { Providers } from "../src/providers.tsx"

const preview: Preview = {
  decorators: [(Story) => <Providers><View className="flex-1 justify-center bg-background p-4"><Story /></View></Providers>],
}
export default preview
