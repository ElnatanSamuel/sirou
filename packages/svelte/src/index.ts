import {
  SirouRouter,
  SirouRouterCore,
  RouteConfig,
  RouteGuard,
  matchRoute,
} from "@sirou/core";
// @ts-ignore
import { beforeNavigate, goto } from "$app/navigation";
import { SvelteAdapter } from "./adapter.js";

/**
 * Create Sirou Svelte router
 */
export function createSirouSvelteRouter<T extends RouteConfig>(config: T) {
  const adapter = new SvelteAdapter();
  // We cast to unknown first to avoid complex type instantiation issues
  // with the generically typed Adapter interface in strict mode
  return new SirouRouterCore(config, adapter) as unknown as SirouRouter<T>;
}

/**
 * A flag to prevent infinite loops when `beforeNavigate` is re-triggered
 * after Sirou calls `goto()` following a successful guard check.
 */
let _sirouNavigating = false;

/**
 * Setup Sirou guards with SvelteKit's beforeNavigate.
 *
 * This intercepts ALL navigations (including raw <a> tag clicks) and runs
 * any guards defined on the matching route.
 *
 * For programmatic navigation via `router.go()`, guards are checked *before*
 * the adapter calls `goto()`, so `beforeNavigate` will see `_sirouNavigating = true`
 * and skip the async guard re-check.
 */
export function setupSirouGuards<T extends RouteConfig>(
  config: T,
  guards: RouteGuard[],
) {
  const guardMap = new Map(guards.map((g) => [g.name, g]));

  beforeNavigate(
    async ({ to, cancel }: { to: { url: URL } | null; cancel: () => void }) => {
      if (!to) return;

      // If this navigation was initiated by Sirou after a successful guard
      // check, skip re-checking to prevent an infinite loop.
      if (_sirouNavigating) {
        _sirouNavigating = false;
        return;
      }

      const match = matchRoute(config, to.url.pathname);
      if (!match || !match.route.guards || match.route.guards.length === 0) {
        return;
      }

      // Cancel the raw navigation. We'll re-issue it via goto() after guards pass.
      cancel();

      const routeDef = match.route;

      for (const guardName of routeDef.guards!) {
        const guard = guardMap.get(guardName);
        if (!guard) continue;

        const result = await guard.execute({
          route: to.url.pathname,
          params: match.params,
          meta: routeDef.meta,
        });

        if (!result.allowed) {
          // Guard blocked. Redirect if specified.
          if (result.redirect) {
            await goto(result.redirect);
          }
          return;
        }
      }

      // All guards passed — re-navigate, signalling Sirou owns this navigation
      // so the loop guard above skips the check.
      _sirouNavigating = true;
      await goto(to.url, { replaceState: false });
    },
  );
}
