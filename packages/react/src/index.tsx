import React, {
  createContext,
  useContext,
  useMemo,
  ReactNode,
  useState,
  useEffect,
} from "react";
import {
  useNavigate,
  useLocation,
  useParams,
  Outlet,
  Link,
  To,
} from "react-router-dom";
import {
  SirouRouter,
  SirouRouterCore,
  RouteConfig,
  InferParams,
  RouteParamConfig,
  FlatRouteMap,
  RouteGuard,
  GuardResult,
  RouteInfo,
} from "@sirou/core";
import { ReactAdapter } from "./adapter.js";

const RouterContext = createContext<{
  router: SirouRouter<any>;
  adapter: ReactAdapter;
} | null>(null);

export interface SirouRouterProviderProps<T extends RouteConfig> {
  config: T;
  guards?: RouteGuard[];
  children?: ReactNode;
}

/**
 * Sirou Router Provider for React apps using React Router
 */
export function SirouRouterProvider<T extends RouteConfig>({
  config,
  guards = [],
  children,
}: SirouRouterProviderProps<T>) {
  const navigate = useNavigate();
  const location = useLocation();

  // Create stable adapter and router instances
  const { adapter, router } = useMemo(() => {
    const adp = new ReactAdapter(navigate, location);
    const r = new SirouRouterCore(config, adp, guards);
    return { adapter: adp, router: r as unknown as SirouRouter<T> };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config]); // Only recreate if config changes

  // Update the adapter reactively when React Router state changes
  useEffect(() => {
    adapter.setReactiveState(navigate, location);
  }, [navigate, location, adapter]);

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
      "useSirouRouter must be used within an SirouRouterProvider",
    );
  }
  return context.router;
}

/**
 * Hook to access type-safe route params
 */
export function useRouteParams<
  T extends RouteConfig,
  TFlat = FlatRouteMap<T>,
  TRoute extends keyof TFlat = keyof TFlat,
>(
  _routeName?: TRoute,
): TFlat[TRoute] extends { params: infer P }
  ? P extends RouteParamConfig
    ? InferParams<P>
    : Record<string, never>
  : Record<string, never> {
  const params = useParams();
  return params as any;
}

/**
 * Alias for `useRouteParams` — matches the React Native adapter's API surface.
 */
export const useSirouParams = useRouteParams;

/**
 * Type-safe Link component for React Sirou apps
 */
export function SirouLink<T extends RouteConfig, TRoute extends keyof T>({
  to,
  params,
  children,
  ...props
}: {
  to: TRoute;
  params?: T[TRoute]["params"] extends RouteParamConfig
    ? InferParams<T[TRoute]["params"]>
    : undefined;
  children: ReactNode;
  [key: string]: any;
}) {
  const router = useSirouRouter<T>();
  const href = (router as any).build(to as any, params as any);

  return (
    <Link to={href as To} {...props}>
      {children}
    </Link>
  );
}

/**
 * Route Guard Wrapper to be used within React Router's route configuration.
 *
 * When a guard blocks navigation and provides a redirect URL, this component
 * uses the internal `goUrl` helper directly to avoid running guards a second
 * time (which `router.replace()` would do and could throw).
 */
export function SirouGuard({
  routeName,
  params,
}: {
  routeName: string;
  params?: any;
}) {
  const router = useSirouRouter();
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    const check = async () => {
      const result: GuardResult = await (router as any).checkGuards(
        routeName as any,
        params,
      );

      if (!active) return;

      if (!result.allowed) {
        setAllowed(false);
        if (!result.allowed && result.redirect) {
          // Use internal goUrl to bypass guard re-execution during the redirect.
          (router as any).goUrl(result.redirect, true);
        }
      } else {
        setAllowed(true);
      }
    };

    check();
    return () => {
      active = false;
    };
  }, [routeName, params, router]);

  if (allowed === null) return null; // Loading state
  if (!allowed) return null;

  return <Outlet />;
}

/**
 * Hook for automated route-based analytics
 */
export function useRouteAnalytics(
  callback: (info: RouteInfo) => void,
  deps: any[] = [],
) {
  const router = useSirouRouter();

  useEffect(() => {
    const unsubscribe = router.subscribe(() => {
      const current = router.current();
      if (current) {
        callback(current);
      }
    });

    // Initial track
    const current = router.current();
    if (current) {
      callback(current);
    }

    return unsubscribe;
  }, [router, ...deps]);
}

/**
 * Hook to automatically update document title based on route metadata
 */
export function useRouteTitle(fallback?: string) {
  const router = useSirouRouter();

  useEffect(() => {
    const unsubscribe = router.subscribe(() => {
      const current = router.current();
      if (current && current.meta.title) {
        document.title = current.meta.title;
      } else if (fallback) {
        document.title = fallback;
      }
    });

    // Initial set
    const current = router.current();
    if (current && current.meta.title) {
      document.title = current.meta.title;
    } else if (fallback) {
      document.title = fallback;
    }

    return unsubscribe;
  }, [router, fallback]);
}

/**
 * Hook to generate breadcrumbs for the current route
 */
export function useBreadcrumbs() {
  const router = useSirouRouter();
  const location = useLocation();

  return useMemo(() => {
    const current = router.current();
    if (!current) return [];

    const segments = current.path.split("/").filter(Boolean);
    const breadcrumbs = [];
    let currentPath = "";

    // This is a simple implementation.
    // For a more robust one, we might need a way to find all parent routes.
    for (const segment of segments) {
      currentPath += `/${segment}`;
      // In a real implementation, we would match currentPath against the config
      // to get the route name and meta.
      // For now, we return the path and segment as label.
      breadcrumbs.push({
        label: segment.charAt(0).toUpperCase() + segment.slice(1),
        path: currentPath,
      });
    }

    return breadcrumbs;
  }, [router, location.pathname]);
}

/**
 * Hook to access pre-fetched route data
 */
export function useRouteData<T = any>(): T | undefined {
  const router = useSirouRouter();
  const route = useSirouRoute();
  return route ? router.getLoaderData(route.name) : undefined;
}

/**
 * Hook to get the current route information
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
 * DevTools Pro component for premium visual debugging of Sirou routes
 */
export function SirouDevTools() {
  const router = useSirouRouter();
  const route = useSirouRoute();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "overview" | "history" | "params" | "meta"
  >("overview");

  // Force re-render on router change to get latest history
  const [history, setHistory] = useState<RouteInfo[]>(router.getHistory());
  useEffect(() => {
    const unsubscribe = router.subscribe(() => {
      setHistory(router.getHistory());
    });
    return unsubscribe;
  }, [router]);

  if (!isOpen) {
    return (
      <button
        id="sirou-devtools-trigger"
        onClick={() => setIsOpen(true)}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          zIndex: 99999,
          padding: "10px 16px",
          background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
          color: "white",
          border: "none",
          borderRadius: "12px",
          cursor: "pointer",
          boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.4)",
          fontWeight: "600",
          fontSize: "13px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          transition: "transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="16 18 22 12 16 6"></polyline>
          <polyline points="8 6 2 12 8 18"></polyline>
        </svg>
        Sirou DevTools
      </button>
    );
  }

  const TabButton = ({
    id,
    label,
  }: {
    id: typeof activeTab;
    label: string;
  }) => (
    <button
      onClick={() => setActiveTab(id)}
      style={{
        padding: "8px 12px",
        background:
          activeTab === id ? "rgba(99, 102, 241, 0.2)" : "transparent",
        color: activeTab === id ? "#818cf8" : "#94a3b8",
        border: "none",
        borderBottom:
          activeTab === id ? "2px solid #818cf8" : "2px solid transparent",
        cursor: "pointer",
        fontSize: "12px",
        fontWeight: "600",
        transition: "all 0.2s",
      }}
    >
      {label}
    </button>
  );

  return (
    <div
      id="sirou-devtools-drawer"
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        bottom: "20px",
        width: "360px",
        background: "rgba(15, 23, 42, 0.8)",
        backdropFilter: "blur(12px)",
        color: "#f8fafc",
        borderLeft: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: "16px",
        boxShadow: "-20px 0 50px -12px rgba(0, 0, 0, 0.5)",
        zIndex: 99999,
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Inter', system-ui, sans-serif",
        overflow: "hidden",
        border: "1px solid rgba(255, 255, 255, 0.05)",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "20px",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "rgba(0,0,0,0.2)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "#4ade80",
              boxShadow: "0 0 10px #4ade80",
            }}
          ></div>
          <h3
            style={{
              margin: 0,
              fontSize: "16px",
              fontWeight: "700",
              letterSpacing: "-0.025em",
            }}
          >
            Sirou Debugger
          </h3>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#94a3b8",
            padding: "6px 12px",
            borderRadius: "6px",
            fontSize: "11px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
        >
          Close
        </button>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          background: "rgba(0,0,0,0.1)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
        }}
      >
        <TabButton id="overview" label="Overview" />
        <TabButton id="history" label="History" />
        <TabButton id="params" label="Params" />
        <TabButton id="meta" label="Meta" />
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
        {activeTab === "overview" && (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "20px" }}
          >
            <Section title="Current Route">
              <ValueRow
                label="Name"
                value={route?.name || "None"}
                color="#4ade80"
              />
              <ValueRow
                label="Path"
                value={route?.path || "None"}
                color="#38bdf8"
              />
            </Section>
            <Section title="Environment">
              <ValueRow label="Platform" value="React" />
              <ValueRow
                label="History Depth"
                value={history.length.toString()}
              />
            </Section>
            <div
              style={{
                marginTop: "auto",
                padding: "12px",
                background: "rgba(99, 102, 241, 0.1)",
                borderRadius: "12px",
                border: "1px solid rgba(99, 102, 241, 0.2)",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: "11px",
                  color: "#818cf8",
                  lineHeight: "1.5",
                }}
              >
                Tip: Sirou automatically optimizes your route matching using a
                high-performance Trie.
              </p>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            {history
              .slice()
              .reverse()
              .map((h, i) => (
                <div
                  key={i}
                  style={{
                    padding: "12px",
                    background:
                      i === 0
                        ? "rgba(99, 102, 241, 0.15)"
                        : "rgba(255, 255, 255, 0.03)",
                    borderRadius: "10px",
                    border:
                      i === 0
                        ? "1px solid rgba(99, 102, 241, 0.3)"
                        : "1px solid transparent",
                    transition: "transform 0.2s",
                  }}
                >
                  <div
                    style={{
                      fontSize: "12px",
                      fontWeight: "600",
                      color: i === 0 ? "#818cf8" : "#f8fafc",
                    }}
                  >
                    {h.name}
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "#94a3b8",
                      marginTop: "4px",
                      fontFamily: "monospace",
                    }}
                  >
                    {h.path}
                  </div>
                </div>
              ))}
            {history.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  color: "#94a3b8",
                  marginTop: "20px",
                }}
              >
                No history yet
              </div>
            )}
          </div>
        )}

        {activeTab === "params" && (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            <JsonBlock label="Route Params" data={route?.params || {}} />
            <JsonBlock label="Query String" data={route?.query || {}} />
          </div>
        )}

        {activeTab === "meta" && (
          <JsonBlock label="Metadata" data={route?.meta || {}} />
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: "12px 20px",
          borderTop: "1px solid rgba(255, 255, 255, 0.1)",
          fontSize: "10px",
          color: "#64748b",
          background: "rgba(0,0,0,0.1)",
        }}
      >
        Sirou Universal Router v1.0.0
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h4
        style={{
          fontSize: "11px",
          textTransform: "uppercase",
          color: "#64748b",
          marginBottom: "12px",
          letterSpacing: "0.05em",
          fontWeight: "700",
        }}
      >
        {title}
      </h4>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {children}
      </div>
    </div>
  );
}

function ValueRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "8px 12px",
        background: "rgba(255, 255, 255, 0.02)",
        borderRadius: "8px",
      }}
    >
      <span style={{ fontSize: "12px", color: "#94a3b8" }}>{label}</span>
      <span
        style={{
          fontSize: "12px",
          color: color || "#f8fafc",
          fontWeight: "500",
        }}
      >
        {value}
      </span>
    </div>
  );
}

function JsonBlock({ label, data }: { label: string; data: any }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <span
        style={{
          fontSize: "11px",
          textTransform: "uppercase",
          color: "#64748b",
          letterSpacing: "0.05em",
          fontWeight: "700",
        }}
      >
        {label}
      </span>
      <pre
        style={{
          margin: 0,
          padding: "12px",
          background: "#0f172a",
          borderRadius: "10px",
          fontSize: "11px",
          color: "#818cf8",
          overflow: "auto",
          border: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}
