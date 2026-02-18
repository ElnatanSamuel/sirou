import {
  AxionAdapter,
  NavigationOptions,
  Location,
  LocationListener,
  Unsubscribe,
} from "@axion/core";
// @ts-ignore
import { goto } from "$app/navigation";
// @ts-ignore
import { page } from "$app/stores";
import { get } from "svelte/store";

/**
 * Svelte adapter implementation using SvelteKit
 */
export class SvelteAdapter implements AxionAdapter {
  async navigate(
    url: string,
    options?: NavigationOptions,
    _routeName?: string,
    _params?: any,
  ): Promise<void> {
    await goto(url, {
      replaceState: false,
      noScroll: !options?.scroll,
      keepFocus: true,
      state: options?.state,
    });
  }

  async replace(
    url: string,
    options?: NavigationOptions,
    _routeName?: string,
    _params?: any,
  ): Promise<void> {
    await goto(url, {
      replaceState: true,
      noScroll: !options?.scroll,
      keepFocus: true,
      state: options?.state,
    });
  }

  async back(): Promise<void> {
    if (typeof window !== "undefined") {
      window.history.back();
    }
  }

  getCurrentLocation(): Location {
    // During SSR, we might need a way to inject specific location if $app/stores isn't available
    // but typically Axion is used in components where $app/stores works.
    let pathname = "/";
    let search = "";
    let hash = "";

    try {
      const $page = get(page) as any;
      if ($page && $page.url) {
        pathname = $page.url.pathname;
        search = $page.url.search;
        hash = $page.url.hash;
      }
    } catch (e) {
      // Fallback for non-Svelte component context if needed
    }

    return {
      pathname,
      search,
      hash,
    };
  }

  subscribe(listener: LocationListener): Unsubscribe {
    const unsubscribe = page.subscribe(($page: any) => {
      if ($page && $page.url) {
        listener({
          pathname: $page.url.pathname,
          search: $page.url.search,
          hash: $page.url.hash,
        });
      }
    });
    return unsubscribe;
  }

  canGoBack(): boolean {
    if (typeof window === "undefined") return false;
    return window.history.length > 1;
  }
}
