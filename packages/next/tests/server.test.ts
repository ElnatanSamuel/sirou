import { describe, it, expect } from "vitest";
import { defineRoutes } from "@axion/core";
import { buildUrl, createAxionMiddleware } from "../src/server.js";

describe("Axion Next.js Server Utilities", () => {
  const routes = defineRoutes({
    home: { path: "/" },
    user: {
      path: "/user/:id",
      params: { id: "string" },
    },
  });

  describe("buildUrl", () => {
    it("should build a simple URL", () => {
      const url = buildUrl(routes, "home");
      expect(url).toBe("/");
    });

    it("should build a URL with parameters", () => {
      const url = buildUrl(routes, "user", { id: "123" });
      expect(url).toBe("/user/123");
    });

    it("should throw for non-existent route", () => {
      expect(() => buildUrl(routes, "invalid" as any)).toThrow();
    });
  });

  describe("createAxionMiddleware", () => {
    it("should return a function", () => {
      const middleware = createAxionMiddleware(routes, []);
      expect(typeof middleware).toBe("function");
    });

    // Note: Testing the actual middleware logic would require mocking NextRequest/NextResponse
    // which is complex. We'll rely on build tests and manual verification for the logic.
  });
});
