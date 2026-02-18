import { RouteConfig, RouteParamConfig, ParamType } from "./types.js";

export type RNLinkingConfig = {
  prefixes: string[];
  config: {
    screens: Record<string, any>;
  };
};

export class DeepLinkGenerator {
  generateReactNativeConfig(
    config: RouteConfig,
    prefixes: string[] = [],
  ): RNLinkingConfig {
    return {
      prefixes,
      config: {
        screens: this.buildScreenConfig(config),
      },
    };
  }

  private buildScreenConfig(config: RouteConfig): Record<string, any> {
    const screens: Record<string, any> = {};

    for (const [name, route] of Object.entries(config)) {
      screens[name] = {
        path: this.convertToRNPath(route.path),
        parse: this.buildParamParser(route.params),
      };

      if (route.children) {
        screens[name].screens = this.buildScreenConfig(route.children);
      }
    }

    return screens;
  }

  private convertToRNPath(path: string): string {
    // Remove leading slash for React Navigation
    return path.startsWith("/") ? path.slice(1) : path;
  }

  private buildParamParser(
    params?: RouteParamConfig,
  ): Record<string, (value: string) => any> {
    if (!params) return {};

    const parsers: Record<string, (value: string) => any> = {};

    for (const [key, config] of Object.entries(params)) {
      const paramConfig =
        typeof config === "string" ? { type: config as ParamType } : config;

      parsers[key] = (value: string) => {
        if (paramConfig.transform) {
          return paramConfig.transform(value);
        }

        switch (paramConfig.type) {
          case "number":
            return parseFloat(value);
          case "boolean":
            return value === "true";
          case "date":
            return new Date(value);
          default:
            return value;
        }
      };
    }

    return parsers;
  }
}
