import { RouteDefinition, RouteParamConfig, RouteConfig } from "./types.js";

export class URLBuilder {
  build(route: RouteDefinition, params?: Record<string, any>): string {
    let path = route.path;

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        const transformed = this.transformParam(route, key, value);
        path = path.replace(`:${key}`, String(transformed));
      }
    }

    return path;
  }

  private transformParam(route: RouteDefinition, key: string, value: any): any {
    if (!route.params) return value;

    const config = (route.params as RouteParamConfig)[key];
    if (typeof config === "object" && config.transform) {
      return config.transform(value);
    }

    return value;
  }
}
