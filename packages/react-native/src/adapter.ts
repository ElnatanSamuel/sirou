import {
  SirouAdapter,
  NavigationOptions,
  Location,
  LocationListener,
  Unsubscribe,
} from "@sirou/core";

/**
 * React Native Navigation type (subset of @react-navigation/native)
 */
export interface RNNavigation {
  navigate(name: string, params?: any): void;
  replace(name: string, params?: any): void;
  goBack(): void;
  canGoBack(): boolean;
  getState(): any;
  addListener(type: string, callback: () => void): () => void;
}

export class ReactNativeAdapter implements SirouAdapter {
  private navigation: RNNavigation;

  constructor(navigation: RNNavigation) {
    this.navigation = navigation;
  }

  /**
   * Updates the underlying navigation object.
   * Useful when the NavigationContainer re-renders and provides a new reference.
   */
  updateNavigation(navigation: RNNavigation) {
    this.navigation = navigation;
  }

  async navigate(
    url: string,
    options?: NavigationOptions,
    routeName?: string,
    params?: Record<string, any>,
  ): Promise<void> {
    if (routeName) {
      this.navigation.navigate(routeName, params);
    } else if (url.startsWith("/") || url.startsWith("http")) {
      // Internal URL-to-routeName matching is now handled by SirouRouterCore.goUrl().
      // If we reach here, it's likely an external link or a fallback.
      console.warn(
        `ReactNativeAdapter: Received raw URL "${url}". Internal navigation should provide a routeName.`,
      );
    }
  }

  async replace(
    url: string,
    options?: NavigationOptions,
    routeName?: string,
    params?: Record<string, any>,
  ): Promise<void> {
    if (routeName) {
      this.navigation.replace(routeName, params);
    } else {
      console.warn(
        `ReactNativeAdapter: replace() requires a routeName for React Navigation compatibility. URL: ${url}`,
      );
    }
  }

  async back(): Promise<void> {
    this.navigation.goBack();
  }

  getCurrentLocation(): Location {
    // This is tricky in RN without a direct URL mapping active.
    // We'll return the current route name as pathname.
    const state = this.navigation.getState();
    if (!state) return { pathname: "/", search: "", hash: "" };

    const route = state.routes[state.index];
    return {
      pathname: route.name, // We treat screen name as pathname
      search: "",
      hash: "",
      state: route.params,
    };
  }

  subscribe(listener: LocationListener): Unsubscribe {
    return this.navigation.addListener("state", () => {
      listener(this.getCurrentLocation());
    });
  }

  canGoBack(): boolean {
    return this.navigation.canGoBack();
  }
}
