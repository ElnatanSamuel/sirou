import React, { createContext, useContext, useMemo, ReactNode } from "react";
import {
  AxionRouter,
  AxionRouterCore,
  RouteConfig,
  InferParams,
  RouteParamConfig,
  RouteGuard,
  DeepLinkGenerator,
} from "@axion/core";
import { useNavigation } from "@react-navigation/native";
import { ReactNativeAdapter, RNNavigation } from "./adapter.js";

const RouterContext = createContext<any>(null);

export interface AxionRouterProviderProps<T extends RouteConfig> {
  config: T;
  guards?: RouteGuard[];
  children?: ReactNode;
  linkingPrefixes?: string[];
}

/**
 * Helper to generate React Navigation linking config
 */
export function generateAxionLinking<T extends RouteConfig>(
  config: T,
  prefixes: string[] = [],
) {
  const generator = new DeepLinkGenerator();
  return generator.generateReactNativeConfig(config, prefixes);
}

/**
 * Axion Router Provider for React Native
 */
export function AxionRouterProvider<T extends RouteConfig>({
  config,
  guards = [],
  children,
}: AxionRouterProviderProps<T>) {
  return (
    <RouterContext.Provider value={{ config, guards }}>
      {children}
    </RouterContext.Provider>
  );
}

/**
 * Hook to access the type-safe Axion router
 */
export function useAxionRouter<T extends RouteConfig>(): AxionRouter<T> {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error(
      "useAxionRouter must be used within an AxionRouterProvider",
    );
  }

  const navigation = useNavigation<RNNavigation>();

  const adapter = useMemo(
    () => new ReactNativeAdapter(navigation),
    [navigation],
  );
  const router = useMemo(() => {
    const r = new AxionRouterCore(context.config, adapter);
    if (context.guards) {
      context.guards.forEach((g: RouteGuard) => r.registerGuard(g));
    }
    return r;
  }, [context.config, context.guards, adapter]);

  return router as unknown as AxionRouter<T>;
}

/**
 * Hook to access type-safe route params
 */
export function useAxionParams<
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
