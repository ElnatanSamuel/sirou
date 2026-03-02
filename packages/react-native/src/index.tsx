import React, { createContext, useContext, useMemo, ReactNode } from "react";
import {
  SirouRouter,
  SirouRouterCore,
  RouteConfig,
  InferParams,
  RouteParamConfig,
  RouteGuard,
  DeepLinkGenerator,
} from "@sirou/core";
import { useNavigation } from "@react-navigation/native";
import { ReactNativeAdapter, RNNavigation } from "./adapter.js";

const RouterContext = createContext<any>(null);

export interface SirouRouterProviderProps<T extends RouteConfig> {
  config: T;
  guards?: RouteGuard[];
  children?: ReactNode;
  linkingPrefixes?: string[];
}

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

/**
 * Sirou Router Provider for React Native
 */
export function SirouRouterProvider<T extends RouteConfig>({
  config,
  guards = [],
  children,
}: SirouRouterProviderProps<T>) {
  return (
    <RouterContext.Provider value={{ config, guards }}>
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
      "useSirouRouter must be used within an SirouRouterProvider",
    );
  }

  const navigation = useNavigation<RNNavigation>();

  const adapter = useMemo(
    () => new ReactNativeAdapter(navigation),
    [navigation],
  );
  const router = useMemo(() => {
    const r = new SirouRouterCore(context.config, adapter);
    if (context.guards) {
      context.guards.forEach((g: RouteGuard) => r.registerGuard(g));
    }
    return r;
  }, [context.config, context.guards, adapter]);

  return router as unknown as SirouRouter<T>;
}

/**
 * Hook to access type-safe route params
 */
export function useSirouParams<
  T extends RouteConfig,
  TRoute extends keyof T,
>(): InferParams<T[TRoute]["params"]> {
  const navigation = useNavigation<any>();
  const state = navigation.getState();
  const route = state?.routes[state.index];
  return (route?.params || {}) as InferParams<T[TRoute]["params"]>;
}

// Basic Link component structure - implementation would depend on UI library (Text, Touchable, etc)
// For now, we export a headless hook or simple component logic
