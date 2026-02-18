"use client";

import React, { createContext, useContext, useMemo, ReactNode } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AxionRouter,
  AxionRouterCore,
  RouteConfig,
  InferParams,
  RouteParamConfig,
  RouteGuard,
  RouteInfo,
} from "@axion/core";
import { NextAdapter } from "./adapter.js";

const RouterContext = createContext<any>(null);

export interface AxionRouterProviderProps<T extends RouteConfig> {
  config: T;
  guards?: RouteGuard[];
  children?: ReactNode;
}

/**
 * Axion Router Provider for Next.js (App Router)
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
 * Hook to access the type-safe Axion router in client components
 */
export function useAxionRouter<T extends RouteConfig>(): AxionRouter<T> {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error(
      "useAxionRouter must be used within an AxionRouterProvider",
    );
  }

  const nextRouter = useRouter();
  const pathname = usePathname();

  const adapter = useMemo(
    () => new NextAdapter(nextRouter, pathname),
    [nextRouter, pathname],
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
 * Hook to access type-safe route params in client components
 */
export function useAxionParams<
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
 * Type-safe Link component for Next.js Axion apps
 */
export function AxionLink<T extends RouteConfig, TRoute extends keyof T>({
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
  const router = useAxionRouter<T>();
  const href = (router as any).build(to as any, params as any);

  return (
    <Link href={href} prefetch={prefetch} className={className} {...props}>
      {children}
    </Link>
  );
}
