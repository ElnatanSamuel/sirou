import { vi } from "vitest";
import "@testing-library/jest-dom";

// Mock React Native
vi.mock("react-native", () => ({
  Platform: {
    OS: "ios",
    select: vi.fn((obj) => obj.ios),
  },
  StyleSheet: {
    create: vi.fn((style) => style),
    flatten: vi.fn((style) => style),
  },
}));

// Mock React Navigation
vi.mock("@react-navigation/native", async () => {
  const actual = await vi.importActual("@react-navigation/native");
  return {
    ...actual,
    useNavigation: () => ({
      navigate: vi.fn(),
      replace: vi.fn(),
      goBack: vi.fn(),
      canGoBack: vi.fn().mockReturnValue(true),
      addListener: vi.fn().mockReturnValue(() => {}),
      getState: vi.fn().mockReturnValue({
        index: 0,
        routes: [{ key: "home", name: "home", params: {} }],
      }),
    }),
  };
});
