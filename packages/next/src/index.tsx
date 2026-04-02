"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useRef,
  useEffect,
  ReactNode,
} from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  SirouRouter,
  SirouRouterCore,
  RouteConfig,
  InferParams,
  RouteParamConfig,
  RouteGuard,
  RouteInfo,
} from "@sirou/core";
import { NextAdapter } from "./adapter.js";

const RouterContext = createContext<any>(null);

export interface SirouRouterProviderProps<T extends RouteConfig> {
  config: T;
  guards?: RouteGuard[];
  children?: ReactNode;
}

/**
 * Sirou Router Provider for Next.js (App Router)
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
 * Hook to access the type-safe Sirou router in client components.
 *
 * A stable router instance is kept in a ref so guards registered after the
 * first render are preserved across re-renders caused by pathname changes.
 */
export function useSirouRouter<T extends RouteConfig>(): SirouRouter<T> {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error(
      "useSirouRouter must be used within an SirouRouterProvider",
    );
  }

  const nextRouter = useRouter();
  const pathname = usePathname();

  // Create the adapter every time pathname changes — adapter is cheap.
  const adapter = useMemo(
    () => new NextAdapter(nextRouter, pathname),
    [nextRouter, pathname],
  );

  // Keep a stable router reference in a ref so it survives re-renders.
  const routerRef = useRef<SirouRouterCore<T> | null>(null);

  if (!routerRef.current) {
    routerRef.current = new SirouRouterCore<T>(
      context.config,
      adapter,
      context.guards ?? [],
    );
  }

  // When pathname changes, update the adapter reference inside the stable router.
  // SirouRouterCore reads adapter.getCurrentLocation() on each call, so we just
  // need to keep the adapter's internal pathname current.
  // The cleanest way: replace the private adapter reference.
  useEffect(() => {
    // Access the private adapter field via bracket notation.
    (routerRef.current as any).adapter = adapter;
  }, [adapter]);

  // Initialize once (guards initial route on first mount).
  useEffect(() => {
    routerRef.current?.initialize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return routerRef.current as unknown as SirouRouter<T>;
}

/**
 * Hook to access type-safe route params in client components
 */
export function useSirouParams<
  T extends RouteConfig,
  TRoute extends keyof T,
>(): InferParams<T[TRoute]["params"]> {
  const params = useSearchParams();
  // Next.js params are often passed to the Page component,
  // but useSearchParams gets the query.
  // For dynamic segments, they are passed as props to the page.
  // This hook is primarily for search params in client components.
  const result: any = {};
  params.forEach((value, key) => {
    result[key] = value;
  });
  return result as InferParams<T[TRoute]["params"]>;
}

/**
 * Type-safe Link component for Next.js Sirou apps
 */
export function SirouLink<T extends RouteConfig, TRoute extends keyof T>({
  to,
  params,
  children,
  prefetch,
  className,
  ...props
}: {
  to: TRoute;
  params?: T[TRoute]["params"] extends RouteParamConfig
    ? InferParams<T[TRoute]["params"]>
    : undefined;
  children: ReactNode;
  prefetch?: boolean;
  className?: string;
  [key: string]: any;
}) {
  const router = useSirouRouter<T>();
  const href = (router as any).build(to as any, params as any);

  return (
    <Link href={href} prefetch={prefetch} className={className} {...props}>
      {children}
    </Link>
  );
}
