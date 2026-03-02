import {
  RouteConfig,
  RouteDefinition,
  RouteParamConfig,
  ParamType,
} from "./types.js";

export type JSONParam = {
  name: string;
  type: ParamType;
  optional: boolean;
  validators: string[];
};

export type JSONRoute = {
  name: string;
  path: string;
  params: JSONParam[];
  meta?: Record<string, any>;
  guards: string[];
};

export type SirouRoutesJSON = {
  version: string;
  routes: JSONRoute[];
};

export class JSONExporter {
  export(config: RouteConfig): SirouRoutesJSON {
    return {
      version: "1.0.0",
      routes: this.buildJSONRoutes(config),
    };
  }

  private buildJSONRoutes(config: RouteConfig, basePath = ""): JSONRoute[] {
    const routes: JSONRoute[] = [];

    for (const [name, route] of Object.entries(config)) {
      const fullPath = basePath + route.path;

      routes.push({
        name,
        path: fullPath,
        params: this.serializeParams(route.params),
        meta: route.meta,
        guards: route.guards || [],
      });

      if (route.children) {
        routes.push(...this.buildJSONRoutes(route.children, fullPath));
      }
    }

    return routes;
  }

  private serializeParams(params?: RouteParamConfig): JSONParam[] {
    if (!params) return [];

    return Object.entries(params).map(([key, config]) => {
      const paramConfig =
        typeof config === "string" ? { type: config as ParamType } : config;

      return {
        name: key,
        type: paramConfig.type,
        optional: paramConfig.optional || false,
        validators: [], // Serializing validators as strings would require a registry
      };
    });
  }
}
