import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  RouteConfig,
  InferParams,
  RouteGuard,
  RouteParamConfig,
} from "@sirou/core";

/**
 * Build URL in Server Components or Middleware
 * This is a pure utility that doesn't rely on React hooks.
 */
export function buildUrl<T extends RouteConfig, TRoute extends keyof T>(
  config: T,
  route: TRoute,
  params?: T[TRoute]["params"] extends RouteParamConfig
    ? InferParams<T[TRoute]["params"]>
    : undefined,
): string {
  const routeDef = config[route as string];
  if (!routeDef) {
    throw new Error(`Route "${route as string}" not found in config`);
  }

  let path = routeDef.path;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      path = path.replace(`:${key}`, String(value));
    }
  }

  return path;
}

/**
 * Middleware utility for server-side guard execution
 */
export function createSirouMiddleware<T extends RouteConfig>(
  config: T,
  guards: RouteGuard[],
) {
  const guardMap = new Map(guards.map((g) => [g.name, g]));

  return async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Direct match check (simplified for middleware)
    // In a real implementation, we'd use the Trie Matcher here.
    // However, the Core already exposes the registry.

    // For now, let's find the first matching route path
    const routeEntry = Object.entries(config).find(([_, def]) => {
      const regex = new RegExp(
        "^" + def.path.replace(/:[^\/]+/g, "([^/]+)") + "$",
      );
      return regex.test(pathname);
    });

    if (!routeEntry) return NextResponse.next();

    const [name, routeDef] = routeEntry;

    if (!routeDef.guards || routeDef.guards.length === 0) {
      return NextResponse.next();
    }

    // Extract params from pathname for the guard context
    const paramNames = (routeDef.path.match(/:[^\/]+/g) || []).map((p) =>
      p.slice(1),
    );
    const paramValues =
      pathname
        .match(
          new RegExp("^" + routeDef.path.replace(/:[^\/]+/g, "([^/]+)") + "$"),
        )
        ?.slice(1) || [];
    const params = Object.fromEntries(
      paramNames.map((name, i) => [name, paramValues[i]]),
    );

    for (const guardName of routeDef.guards) {
      const guard = guardMap.get(guardName);
      if (!guard) {
        console.warn(`Guard "${guardName}" not registered in middleware.`);
        continue;
      }

      const result = await guard.execute({
        route: pathname,
        params,
        meta: routeDef.meta || {},
        context: { request },
      });

      if (!result.allowed) {
        if (result.redirect) {
          return NextResponse.redirect(new URL(result.redirect, request.url));
        }
        return new NextResponse(result.reason || "Forbidden", { status: 403 });
      }
    }

    return NextResponse.next();
  };
}

/**
 * Typed redirect for Server Actions or API Routes
 */
export function redirect<T extends RouteConfig, TRoute extends keyof T>(
  config: T,
  route: TRoute,
  params?: T[TRoute]["params"] extends RouteParamConfig
    ? InferParams<T[TRoute]["params"]>
    : undefined,
) {
  const url = buildUrl(config, route, params);
  // We use NextResponse.redirect or the standard redirect from next/navigation
  // depending on where this is called. This helper just builds the URL.
  return url;
}
