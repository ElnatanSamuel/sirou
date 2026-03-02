import {
  SirouAdapter,
  Location,
  LocationListener,
  NavigationOptions,
  Unsubscribe,
} from "@sirou/core";
import { NavigateFunction, Location as RRLocation } from "react-router-dom";

/**
 * React adapter for Sirou that wraps React Router
 */
export class ReactAdapter implements SirouAdapter {
  private navigateFn: NavigateFunction;
  private location: RRLocation;
  private listeners: Set<LocationListener> = new Set();

  constructor(navigateFn: NavigateFunction, location: RRLocation) {
    this.navigateFn = navigateFn;
    this.location = location;
  }

  /**
   * Update the internal reactive state from React hooks
   */
  setReactiveState(navigateFn: NavigateFunction, location: RRLocation) {
    this.navigateFn = navigateFn;
    const oldLocation = this.location;
    this.location = location;

    // If location changed, notify listeners
    if (
      oldLocation.pathname !== location.pathname ||
      oldLocation.search !== location.search ||
      oldLocation.hash !== location.hash
    ) {
      const sirouLocation: Location = {
        pathname: location.pathname,
        search: location.search,
        hash: location.hash,
        state: location.state,
      };
      this.listeners.forEach((l) => l(sirouLocation));
    }
  }

  async navigate(
    url: string,
    options?: NavigationOptions,
    _routeName?: string,
    _params?: any,
  ): Promise<void> {
    this.navigateFn(url, { replace: false, state: options?.state });
  }

  async replace(
    url: string,
    options?: NavigationOptions,
    _routeName?: string,
    _params?: any,
  ): Promise<void> {
    this.navigateFn(url, { replace: true, state: options?.state });
  }

  async back(): Promise<void> {
    window.history.back();
  }

  getCurrentLocation(): Location {
    return {
      pathname: this.location.pathname,
      search: this.location.search,
      hash: this.location.hash,
      state: this.location.state,
    };
  }

  subscribe(listener: LocationListener): Unsubscribe {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  canGoBack(): boolean {
    return window.history.length > 1;
  }
}
