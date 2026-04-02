import {
  RouteConfig,
  RouteDefinition,
  RouteGuard,
  GuardResult,
  RouteInfo,
  NavigationOptions,
  InferParams,
  ParamType,
  RouteParamConfig,
  RouteMeta,
  SirouAdapter,
  SirouRouter,
  Location,
  Unsubscribe,
} from "./types.js";
import { RouteTrie } from "./matcher.js";
import { URLBuilder } from "./builder.js";

export class SirouRouterCore<TConfig extends RouteConfig> {
  private config: TConfig;
  private adapter: SirouAdapter;
  private trie: RouteTrie;
  private builder: URLBuilder;
  private guards: Map<string, RouteGuard> = new Map();
  private listeners: Set<(location: Location) => void> = new Set();
  private flatRoutesMap: Map<string, RouteDefinition> = new Map();
  private loaderData: Map<string, any> = new Map();
  private history: RouteInfo[] = [];

  constructor(
    config: TConfig,
    adapter: SirouAdapter,
    initialGuards: RouteGuard[] = [],
  ) {
    this.config = config;
    this.adapter = adapter;
    this.trie = new RouteTrie();
    this.builder = new URLBuilder();

    // Flatten and insert routes into trie and flatRoutesMap
    this.flattenAndInsert(config);

    // Register initial guards
    initialGuards.forEach((g) => this.registerGuard(g));

    // DevTools integration
    if (typeof window !== "undefined") {
      (window as any).__SIROU_ROUTER__ = this;
    }

    // Subscribe to adapter changes
    this.adapter.subscribe((location) => {
      this.notify(location);
    });
  }

  /**
   * Initializes the router by checking guards and loaders for the initial route.
   * This should be called once the router is fully configured and guards are registered.
   */
  async initialize(): Promise<void> {
    const current = this.current();
    if (!current) return;

    const route = this.flatRoutesMap.get(current.name);
    if (!route) return;

    // Check guards for initial route
    const guardResult = await this.executeGuards(route, current.params);
    if (!guardResult.allowed) {
      if (guardResult.redirect) {
        return this.goUrl(guardResult.redirect, true);
      }
      // If blocked on initial load with no redirect, we might want to stay or show error
      console.error(`Initial route blocked: ${guardResult.reason}`);
    }

    this.history.push(current);

    // Run initial loader
    if (route.loader) {
      try {
        const data = await route.loader({
          route: current.path,
          params: current.params,
          meta: current.meta,
        });
        this.loaderData.set(current.name, data);
        this.notify(this.adapter.getCurrentLocation());
      } catch (e) {
        console.error("Initial loader failed:", e);
      }
    }
  }

  /**
   * Internal helper to handle URL-based navigation (mainly for redirects)
   */
  private async goUrl(url: string, replace = false): Promise<void> {
    const match = this.trie.match(url);
    if (match) {
      // Internal redirect - treat as route-based navigation
      return replace
        ? this.replace(match.name, match.params)
        : this.go(match.name, match.params);
    }
    // External or unhandled URL - pass directly to adapter
    return replace
      ? this.adapter.replace(url, undefined, undefined, undefined)
      : this.adapter.navigate(url, undefined, undefined, undefined);
  }

  private flattenAndInsert(
    config: RouteConfig,
    basePath = "",
    prefix = "",
  ): void {
    for (const [name, route] of Object.entries(config)) {
      const dottedName = prefix + name;
      const fullPath = basePath + route.path;

      this.trie.insert(dottedName, route, fullPath);
      this.flatRoutesMap.set(dottedName, route);

      if (route.children) {
        this.flattenAndInsert(route.children, fullPath, dottedName + ".");
      }
    }
  }

  async go(routeName: string, params?: any): Promise<void> {
    const route = this.getRoute(routeName);
    const url = this.builder.build(route, params);

    this.validateParams(route, params);

    const guardResult = await this.executeGuards(route, params);
    if (!guardResult.allowed) {
      if (guardResult.redirect) {
        return this.goUrl(guardResult.redirect);
      }
      throw new Error(
        `Navigation blocked: ${guardResult.reason || "Unknown reason"}`,
      );
    }

    // Execute loader if present
    if (route.loader) {
      const data = await route.loader({
        route: route.path,
        params: params || {},
        meta: route.meta,
      });
      this.loaderData.set(routeName, data);
    }

    await this.adapter.navigate(url, undefined, routeName, params);
  }

  async replace(routeName: string, params?: any): Promise<void> {
    const route = this.getRoute(routeName);
    const url = this.builder.build(route, params);

    this.validateParams(route, params);

    const guardResult = await this.executeGuards(route, params);
    if (!guardResult.allowed) {
      if (guardResult.redirect) {
        return this.goUrl(guardResult.redirect, true);
      }
      throw new Error(
        `Navigation blocked: ${guardResult.reason || "Unknown reason"}`,
      );
    }

    // Execute loader if present
    if (route.loader) {
      const data = await route.loader({
        route: route.path,
        params: params || {},
        meta: route.meta,
      });
      this.loaderData.set(routeName, data);
    }

    await this.adapter.replace(url, undefined, routeName, params);
  }

  build(routeName: string, params?: any): string {
    const route = this.getRoute(routeName);
    return this.builder.build(route, params);
  }

  async back(): Promise<void> {
    return this.adapter.back();
  }

  current(): RouteInfo | null {
    const location = this.adapter.getCurrentLocation();
    const match = this.trie.match(location.pathname);

    if (!match) return null;

    return {
      name: match.name,
      path: location.pathname,
      params: match.params,
      query: {}, // TODO: Implement query parsing
      meta: match.route.meta || {},
    };
  }

  canGoBack(): boolean {
    return this.adapter.canGoBack();
  }

  subscribe(listener: (location: Location) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(location: Location): void {
    const current = this.current();
    if (current) {
      // Avoid duplicate history entries if location change didn't change the route
      const last = this.history[this.history.length - 1];
      if (
        !last ||
        last.path !== current.path ||
        JSON.stringify(last.params) !== JSON.stringify(current.params)
      ) {
        this.history.push(current);
        if (this.history.length > 20) {
          this.history.shift();
        }
      }
    }
    this.listeners.forEach((l) => l(location));
  }

  getHistory(): RouteInfo[] {
    return [...this.history];
  }

  getLoaderData(routeName: string): any {
    return this.loaderData.get(routeName);
  }

  registerGuard(guard: RouteGuard): void {
    this.guards.set(guard.name, guard);
  }

  getMeta(routeName: string): RouteMeta {
    return this.getRoute(routeName).meta || {};
  }

  async checkGuards(routeName: string, params?: any): Promise<GuardResult> {
    const route = this.getRoute(routeName);
    this.validateParams(route, params);
    return this.executeGuards(route, params);
  }

  private getRoute(name: string): RouteDefinition {
    const route = this.flatRoutesMap.get(name);
    if (!route) {
      throw new Error(`Route "${name}" not found in configuration.`);
    }
    return route;
  }

  private validateParams(
    route: RouteDefinition,
    params?: Record<string, any>,
  ): void {
    if (!route.params) return;

    for (const [key, config] of Object.entries(route.params)) {
      const value = params?.[key];
      const paramConfig =
        typeof config === "string" ? { type: config as ParamType } : config;

      if (value === undefined && !paramConfig.optional) {
        throw new Error(`Missing required param: ${key}`);
      }

      if (value !== undefined && !this.isValidType(value, paramConfig.type)) {
        throw new Error(
          `Invalid type for param "${key}": expected ${paramConfig.type}`,
        );
      }

      if (
        value !== undefined &&
        paramConfig.validate &&
        !paramConfig.validate(value)
      ) {
        throw new Error(`Validation failed for param: ${key}`);
      }
    }
  }

  private isValidType(value: any, type: ParamType): boolean {
    switch (type) {
      case "string":
        return typeof value === "string";
      case "number":
        return typeof value === "number";
      case "boolean":
        return typeof value === "boolean";
      case "date":
        return value instanceof Date;
      default:
        return false;
    }
  }

  private async executeGuards(
    route: RouteDefinition,
    params?: Record<string, any>,
  ): Promise<GuardResult> {
    if (!route.guards || route.guards.length === 0) {
      return { allowed: true };
    }

    for (const guardName of route.guards) {
      const guard = this.guards.get(guardName);
      if (!guard) {
        console.warn(`Guard "${guardName}" not registered.`);
        continue;
      }

      const result = await guard.execute({
        route: route.path,
        params: params || {},
        meta: route.meta,
      });

      if (!result.allowed) {
        return result;
      }
    }

    return { allowed: true };
  }
}
