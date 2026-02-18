import { describe, it, expect } from "vitest";
import { SchemaValidator } from "../src/validator.js";
import { defineRoutes } from "../src/index.js";

describe("SchemaValidator", () => {
  it("should validate a correct schema", () => {
    const routes = defineRoutes({
      home: { path: "/" },
      profile: {
        path: "/user/:id",
        params: { id: "string" },
      },
    });

    const validator = new SchemaValidator();
    const result = validator.validate(routes);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("should detect duplicate paths", () => {
    const routes = defineRoutes({
      home: { path: "/" },
      homeAlias: { path: "/" },
    });

    const validator = new SchemaValidator();
    const result = validator.validate(routes);

    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].type).toBe("duplicate_path");
  });

  it("should detect missing param configuration", () => {
    const routes = defineRoutes({
      profile: {
        path: "/user/:id",
        // Missing params config
      },
    });

    const validator = new SchemaValidator();
    const result = validator.validate(routes);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.type === "invalid_param")).toBe(true);
  });

  it("should detect unused param configuration", () => {
    const routes = defineRoutes({
      profile: {
        path: "/user",
        params: { id: "string" }, // id not in path
      },
    });

    const validator = new SchemaValidator();
    const result = validator.validate(routes);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.type === "invalid_param")).toBe(true);
  });
});
