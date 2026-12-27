import type { Preview } from "@storybook/react-native"
import { View } from "react-native"
import { Providers } from "../src/providers.tsx"

/** A story sets `mode`, `density` or `locale` as parameters. Without them the device decides. */
const preview: Preview = {
  decorators: [
    (Story, { parameters: { fullscreen, mode, density, locale } }) => (
      <Providers mode={mode} density={density} locale={locale}>
        <View
          style={{ direction: locale === "ar" ? "rtl" : "ltr" }}
          className={`flex-1 bg-background ${fullscreen ? "" : "justify-center p-4"}`}
        >
          <Story />
        </View>
      </Providers>
    ),
  ],
}
export default preview
