import { RouteConfig, RouteDefinition } from "./types.js";

export type ValidationError = {
  type: "duplicate_path" | "invalid_param" | "missing_name" | "invalid_guard";
  message: string;
  route?: string;
  path?: string;
};

export type ValidationResult = {
  valid: boolean;
  errors: ValidationError[];
};

export class SchemaValidator {
  validate(config: RouteConfig): ValidationResult {
    const errors: ValidationError[] = [];
    const seenPaths = new Set<string>();

    this.validateRoutes(config, "", seenPaths, errors);

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  private validateRoutes(
    config: RouteConfig,
    basePath: string,
    seenPaths: Set<string>,
    errors: ValidationError[],
  ): void {
    for (const [name, route] of Object.entries(config)) {
      const fullPath = basePath + route.path;

      // Check for duplicate paths
      if (seenPaths.has(fullPath)) {
        errors.push({
          type: "duplicate_path",
          message: `Duplicate path detected: ${fullPath}`,
          route: name,
          path: fullPath,
        });
      }
      seenPaths.add(fullPath);

      // Check if path has params but no config
      const pathParams = this.extractPathParams(route.path);
      if (pathParams.length > 0 && !route.params) {
        errors.push({
          type: "invalid_param",
          message: `Route "${name}" has path parameters but no params configuration`,
          route: name,
        });
      }

      // Validate params
      if (route.params) {
        this.validateParams(name, route, errors);
      }

      // Validate guards (basic check)
      if (route.guards && route.guards.length === 0) {
        errors.push({
          type: "invalid_guard",
          message: `Route "${name}" has empty guards array`,
          route: name,
        });
      }

      // Recursively validate children
      if (route.children) {
        this.validateRoutes(route.children, fullPath, seenPaths, errors);
      }
    }
  }

  private validateParams(
    name: string,
    route: RouteDefinition,
    errors: ValidationError[],
  ): void {
    if (!route.params) return;

    const pathParams = this.extractPathParams(route.path);
    const configuredParams = Object.keys(route.params);

    // Check if all path params have config
    for (const pathParam of pathParams) {
      if (!configuredParams.includes(pathParam)) {
        errors.push({
          type: "invalid_param",
          message: `Path parameter ":${pathParam}" in route "${name}" is not configured in params`,
          route: name,
        });
      }
    }

    // Check for configured params not in path
    for (const configParam of configuredParams) {
      if (!pathParams.includes(configParam)) {
        errors.push({
          type: "invalid_param",
          message: `Configured parameter "${configParam}" in route "${name}" is not used in path`,
          route: name,
        });
      }
    }
  }

  private extractPathParams(path: string): string[] {
    const matches = path.match(/:([a-zA-Z0-9_]+)/g);
    if (!matches) return [];
    return matches.map((m) => m.slice(1)); // Remove the ':' prefix
  }
}
