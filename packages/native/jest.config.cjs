module.exports = {
  preset: "jest-expo",
  resolver: "react-native-reanimated/jest/resolver.js",
  testMatch: ["<rootDir>/src/**/*.test.tsx"],
  testEnvironmentOptions: { customExportConditions: ["source", "require", "react-native"] },
  // One bundled file instead of thousands of ES modules.
  moduleNameMapper: {
    // The native variant installs JSI bindings that do not exist in Node.
    installUIRuntimeBindings$:
      "<rootDir>/node_modules/react-native-gesture-handler/src/handlers/gestures/installUIRuntimeBindings.web.ts",
    "^lucide-react-native$": "<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js",
  },
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  // pnpm nests packages, so everything React Native related anywhere in the path is transpiled.
  transformIgnorePatterns: [
    "node_modules/(?!(.pnpm/[^/]*(react-native|expo|rn-primitives|uniwind|lucide|formatjs|intl-messageformat)|(@?react-native|expo|@expo|@rn-primitives|uniwind|lucide|intl-messageformat|@formatjs)))",
  ],
}
