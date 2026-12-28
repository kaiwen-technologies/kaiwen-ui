# @kaiwen-ui/native

React Native components, layouts and complete screens for iOS and Android, styled with Tailwind CSS 4 through Uniwind.

## Install

The quickest way is a new Expo project:

```bash
npx kaiwen-ui create my-app --platform expo --starter ai-chat
```

In an existing project:

```bash
npx expo install @kaiwen-ui/native @kaiwen-ui/core uniwind tailwindcss lucide-react-native react-native-gesture-handler react-native-reanimated react-native-worklets react-native-safe-area-context react-native-screens react-native-svg
```

```css
@import "tailwindcss";
@import "uniwind";
@import "@kaiwen-ui/native/styles.css";
```

Wrap Metro with `withUniwindConfig` and render `PortalHost` after the app. The guide below explains both.

## Use

```tsx
import { Button, Text } from "@kaiwen-ui/native"

export const Save = () => (
  <Button>
    <Text>Save changes</Text>
  </Button>
)
```

Controls are at least 44 pt high. Recording and file picking use Expo modules that you pass in, so the package works without them. Complete screens are in `@kaiwen-ui/native/templates`.

The components are tested with Jest and in the web build. They have not been checked on physical devices yet.

## Links

- [Mobile guide](https://ui.kaiwen.com.tr/docs/mobile)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
