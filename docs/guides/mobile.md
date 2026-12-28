---
order: 7
title: Mobile apps
description: React Native components, styles and distribution.
---

`@kaiwen-ui/native` builds on React Native Reusables, rn-primitives and Uniwind, which brings Tailwind 4 to React Native.

```bash
npx expo install @kaiwen-ui/native @kaiwen-ui/core uniwind tailwindcss lucide-react-native \
  react-native-gesture-handler react-native-reanimated react-native-worklets \
  react-native-safe-area-context react-native-screens react-native-svg
```

```css
@import "tailwindcss";
@import "uniwind";
@import "@kaiwen-ui/native/styles.css";
```

Wrap Metro with `withUniwindConfig`, and render `PortalHost` after the app so that menus and dialogs have a place. The Expo starter shows the complete setup.

## Differences from the web

- Text inherits no style from a view. Components pass text styles through a context; use `Text` inside them.
- Menus open on press, tooltips on long press.
- Density is `touch`: controls are at least 44 pt high.
- Recording and file picking use Expo modules that you pass in, so the package works without them. `createExpoRecorder` and the document picker helper live in `@kaiwen-ui/native/expo`.

## Source installation

The shadcn CLI also copies mobile components, because React Native Reusables uses the same registry format. Items start with `rn-`:

```bash
npx shadcn@latest add @kaiwen-ui/rn-button
```

This needs a `components.json` and the `@/*` path alias in `tsconfig.json`. Import `components/kaiwen/styles.css` after Uniwind. Uniwind and `PortalHost` still have to be set up by hand.
