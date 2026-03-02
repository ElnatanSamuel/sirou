import {
  SirouAdapter,
  NavigationOptions,
  Location,
  LocationListener,
  Unsubscribe,
} from "@sirou/core";

/**
 * Next.js Router type from next/navigation
 */
export interface NextRouter {
  push(href: string, options?: { scroll?: boolean }): void;
  replace(href: string, options?: { scroll?: boolean }): void;
  forward(): void;
  back(): void;
  prefetch(href: string): void;
  refresh(): void;
}

/**
 * Next.js adapter implementation
 */
export class NextAdapter implements SirouAdapter {
  private router: NextRouter;
  private pathname: string;

  constructor(router: NextRouter, pathname: string) {
    this.router = router;
    this.pathname = pathname;
  }

  async navigate(
    url: string,
    options?: NavigationOptions,
    _routeName?: string,
    _params?: any,
  ): Promise<void> {
    this.router.push(url, { scroll: options?.scroll ?? true });
  }

  async replace(
    url: string,
    options?: NavigationOptions,
    _routeName?: string,
    _params?: any,
  ): Promise<void> {
    this.router.replace(url, { scroll: options?.scroll ?? true });
  }

  async back(): Promise<void> {
    this.router.back();
  }

  getCurrentLocation(): Location {
    return {
      pathname: this.pathname,
      search: "", // Search params handled via separate hook in Next.js
      hash: "", // Hash not easily accessible on server but can be matched on client
    };
  }

  subscribe(listener: LocationListener): Unsubscribe {
    // Next.js handles route transitions internally.
    // Client components re-render when pathname changes.
    return () => {};
  }

  canGoBack(): boolean {
    // Next.js doesn't provide a direct way to check history length
    // but we can assume true if we're in a browser.
    if (typeof window === "undefined") return false;
    return window.history.length > 1;
  }
}
