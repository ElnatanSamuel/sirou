import { defineConfig } from "vitest/config";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@sirou/core": path.resolve(__dirname, "../core/dist/index.mjs"),
      "$app/navigation": path.resolve(
        __dirname,
        "tests/mocks/app-navigation.ts",
      ),
      "$app/stores": path.resolve(__dirname, "tests/mocks/app-stores.ts"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom", // Svelte components/adapters often need DOM
  },
});
