import "react-native-gesture-handler/jestSetup"

jest.mock(
  "react-native-safe-area-context",
  () => (jest.requireActual("react-native-safe-area-context/jest/mock") as { default: object }).default,
)
require("react-native-reanimated").setUpTests()
