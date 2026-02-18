import { describe, it, expect, vi, beforeEach } from "vitest";
import { SvelteAdapter } from "../src/adapter.js";
import * as navigation from "./mocks/app-navigation";
import { page } from "./mocks/app-stores";

describe("SvelteAdapter", () => {
  let adapter: SvelteAdapter;

  beforeEach(() => {
    vi.clearAllMocks();
    adapter = new SvelteAdapter();
    page.set({
      url: new URL("http://localhost/current"),
      params: {},
      route: { id: "current" },
      status: 200,
      error: null,
      data: {},
      form: null,
    });
  });

  it("should call goto on navigate", async () => {
    await adapter.navigate("/test", { scroll: true });
    expect(navigation.goto).toHaveBeenCalledWith(
      "/test",
      expect.objectContaining({
        replaceState: false,
        noScroll: false,
      }),
    );
  });

  it("should call goto with replace on replace", async () => {
    await adapter.replace("/test", { scroll: false });
    expect(navigation.goto).toHaveBeenCalledWith(
      "/test",
      expect.objectContaining({
        replaceState: true,
        noScroll: true,
      }),
    );
  });

  it("should get current location from store", () => {
    const loc = adapter.getCurrentLocation();
    expect(loc.pathname).toBe("/current");
  });
});
