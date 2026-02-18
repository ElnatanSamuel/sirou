import { RouteConfig, AxionAdapter, AxionRouter } from "./types.js";
import { AxionRouterCore } from "./router.js";

export * from "./types.js";
export * from "./router.js";
export { RouteTrie, populateTrie, matchRoute } from "./matcher.js";
export * from "./builder.js";
export * from "./exporter.js";
export * from "./validator.js";
export * from "./deep-link.js";

/**
 * Define routes with full type inference
 */
export function defineRoutes<T extends RouteConfig>(config: T): T {
  return config;
}

/**
 * Create a router instance
 */
export function createRouter<T extends RouteConfig>(
  config: T,
  adapter: AxionAdapter,
): AxionRouter<T> {
  return new AxionRouterCore(config, adapter) as unknown as AxionRouter<T>;
}
