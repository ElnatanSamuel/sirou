import { describe, it, expect, vi, beforeEach } from "vitest";
import { ReactNativeAdapter } from "../src/adapter.js";

describe("ReactNativeAdapter", () => {
  let navigation: any;
  let adapter: ReactNativeAdapter;

  beforeEach(() => {
    navigation = {
      navigate: vi.fn(),
      replace: vi.fn(),
      goBack: vi.fn(),
      canGoBack: vi.fn().mockReturnValue(true),
      getState: vi.fn().mockReturnValue({
        index: 0,
        routes: [{ name: "current", params: { id: "1" } }],
      }),
      addListener: vi.fn().mockReturnValue(() => {}),
    };
    adapter = new ReactNativeAdapter(navigation);
  });

  it("should call navigation.navigate with routeName and params", async () => {
    await adapter.navigate("/user/123", {}, "user", { id: "123" });
    expect(navigation.navigate).toHaveBeenCalledWith("user", { id: "123" });
  });

  it("should warn if routeName is missing during navigate", async () => {
    const consoleSpy = vi.spyOn(console, "warn");
    await adapter.navigate("/user/123");
    expect(consoleSpy).toHaveBeenCalled();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it("should call navigation.replace with routeName and params", async () => {
    await adapter.replace("/user/123", {}, "user", { id: "123" });
    expect(navigation.replace).toHaveBeenCalledWith("user", { id: "123" });
  });

  it("should call navigation.goBack", async () => {
    await adapter.back();
    expect(navigation.goBack).toHaveBeenCalled();
  });

  it("should get current location from state", () => {
    const loc = adapter.getCurrentLocation();
    expect(loc.pathname).toBe("current");
    expect(loc.state).toEqual({ id: "1" });
  });
});
