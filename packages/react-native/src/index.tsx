import React, {
  createContext,
  useContext,
  useMemo,
  ReactNode,
  useEffect,
  useState,
} from "react";
import {
  SirouRouter,
  SirouRouterCore,
  RouteConfig,
  InferParams,
  RouteParamConfig,
  RouteGuard,
  DeepLinkGenerator,
  RouteInfo,
} from "@sirou/core";
import { useNavigation } from "@react-navigation/native";
import { ReactNativeAdapter, RNNavigation } from "./adapter.js";

/**
 * Helper to generate React Navigation linking config
 */
export function generateSirouLinking<T extends RouteConfig>(
  config: T,
  prefixes: string[] = [],
) {
  const generator = new DeepLinkGenerator();
  return generator.generateReactNativeConfig(config, prefixes);
}

const RouterContext = createContext<{
  router: SirouRouter<any>;
  adapter: ReactNativeAdapter;
} | null>(null);

export interface SirouRouterProviderProps<T extends RouteConfig> {
  config: T;
  guards?: RouteGuard[];
  children?: ReactNode;
  linkingPrefixes?: string[];
}

/**
 * Sirou Router Provider for React Native
 * This MUST be placed inside the NavigationContainer to access navigation state.
 */
export function SirouRouterProvider<T extends RouteConfig>({
  config,
  guards = [],
  children,
}: SirouRouterProviderProps<T>) {
  const navigation = useNavigation<RNNavigation>();

  // Create stable adapter and router instances
  const { adapter, router } = useMemo(() => {
    const adp = new ReactNativeAdapter(navigation);
    const r = new SirouRouterCore(config, adp, guards);
    return { adapter: adp, router: r as unknown as SirouRouter<T> };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config]); // Only recreate if config changes

  // Update the adapter reactively if navigation reference changes
  useEffect(() => {
    adapter.updateNavigation(navigation);
  }, [navigation, adapter]);

  // Handle initialization exactly once
  useEffect(() => {
    (router as any).initialize();
  }, [router]);

  return (
    <RouterContext.Provider value={{ router, adapter }}>
      {children}
    </RouterContext.Provider>
  );
}

/**
 * Hook to access the type-safe Sirou router
 */
export function useSirouRouter<T extends RouteConfig>(): SirouRouter<T> {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error(
      "useSirouRouter must be used within an SirouRouterProvider. Ensure the provider is INSIDE your NavigationContainer.",
    );
  }
  return context.router;
}

/**
 * Hook to access the current route info
 */
export function useSirouRoute(): RouteInfo | null {
  const router = useSirouRouter();
  const [current, setCurrent] = useState<RouteInfo | null>(router.current());

  useEffect(() => {
    const unsubscribe = router.subscribe(() => {
      setCurrent(router.current());
    });
    return unsubscribe;
  }, [router]);

  return current;
}

/**
 * Hook to access type-safe route params
 */
export function useSirouParams<
  T extends RouteConfig,
  TRoute extends keyof T,
>(): InferParams<T[TRoute]["params"]> {
  const route = useSirouRoute();
  return (route?.params || {}) as InferParams<T[TRoute]["params"]>;
}
