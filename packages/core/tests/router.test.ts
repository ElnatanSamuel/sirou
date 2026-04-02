import { describe, it, expect, vi } from "vitest";
import {
  defineRoutes,
  createRouter,
  SirouAdapter,
  RouteGuard,
} from "../src/index.js";

describe("Sirou Router Core", () => {
  const routes = defineRoutes({
    home: {
      path: "/",
      meta: { public: true },
    },
    profile: {
      path: "/user/:id",
      params: {
        id: "string",
      },
      meta: { requiresAuth: true },
      guards: ["auth"],
    },
    post: {
      path: "/post/:postId",
      params: {
        postId: {
          type: "number",
          transform: (v) => parseInt(v, 10),
        },
      },
    },
  });

  const createMockAdapter = (initialPath = "/"): SirouAdapter => ({
    navigate: vi.fn().mockResolvedValue(undefined),
    replace: vi.fn().mockResolvedValue(undefined),
    back: vi.fn().mockResolvedValue(undefined),
    getCurrentLocation: () => ({ pathname: initialPath, search: "", hash: "" }),
    subscribe: () => () => {},
    canGoBack: () => true,
  });

  it("should build URLs correctly", () => {
    const adapter = createMockAdapter();
    const router = createRouter(routes, adapter);

    expect(router.build("home")).toBe("/");
    expect(router.build("profile", { id: "123" })).toBe("/user/123");
    expect(router.build("post", { postId: 456 })).toBe("/post/456");
  });

  it("should navigate correctly", async () => {
    const adapter = createMockAdapter();
    const router = createRouter(routes, adapter);

    router.registerGuard({
      name: "auth",
      execute: async () => ({ allowed: true }),
    });

    await router.go("home");
    expect(adapter.navigate).toHaveBeenCalledWith(
      "/",
      undefined,
      "home",
      undefined,
    );

    await router.go("profile", { id: "abc" });
    expect(adapter.navigate).toHaveBeenCalledWith(
      "/user/abc",
      undefined,
      "profile",
      { id: "abc" },
    );
  });

  it("should validate params", async () => {
    const adapter = createMockAdapter();
    const router = createRouter(routes, adapter);

    // @ts-expect-error - testing invalid param type
    await expect(
      router.go("post", { postId: "not-a-number" as any }),
    ).rejects.toThrow();
  });

  it("should execute guards", async () => {
    const adapter = createMockAdapter();
    const router = createRouter(routes, adapter);

    const authGuard: RouteGuard = {
      name: "auth",
      execute: async () => ({ allowed: false, redirect: "/login" }),
    };

    router.registerGuard(authGuard);

    await router.go("profile", { id: "123" });
    expect(adapter.navigate).toHaveBeenCalledWith(
      "/login",
      undefined,
      undefined,
      undefined,
    );
  });

  it("should match current route", () => {
    const adapter = createMockAdapter("/user/456");
    const router = createRouter(routes, adapter);

    const current = router.current();
    expect(current?.name).toBe("profile");
    expect(current?.params).toEqual({ id: "456" });
  });

  it("should handle wildcard matching (404)", () => {
    const routesWith404 = defineRoutes({
      home: { path: "/" },
      notFound: { path: "*" },
    });
    const adapter = createMockAdapter("/something-random");
    const router = createRouter(routesWith404, adapter);

    const current = router.current();
    expect(current?.name).toBe("notFound");
  });

  it("should prioritize exact match over wildcard", () => {
    const routesWithConflict = defineRoutes({
      about: { path: "/about" },
      catchAll: { path: "*" },
    });

    const adapter1 = createMockAdapter("/about");
    const router1 = createRouter(routesWithConflict, adapter1);
    expect(router1.current()?.name).toBe("about");

    const adapter2 = createMockAdapter("/random");
    const router2 = createRouter(routesWithConflict, adapter2);
    expect(router2.current()?.name).toBe("catchAll");
  });
});
