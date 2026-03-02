/**
 * Extract param names from a path string
 */
export type ExtractParams<Path extends string> =
  Path extends `${infer _Start}:${infer Param}/${infer Rest}`
    ? Param | ExtractParams<`/${Rest}`>
    : Path extends `${infer _Start}:${infer Param}`
      ? Param
      : never;

/**
 * Param type mapping
 */
export type ParamType = "string" | "number" | "boolean" | "date";

export type ParamTypeMap = {
  string: string;
  number: number;
  boolean: boolean;
  date: Date;
};

/**
 * Route param configuration
 */
export type RouteParamConfig = {
  [key: string]:
    | {
        type: ParamType;
        optional?: boolean;
        validate?: (value: any) => boolean;
        transform?: (value: string) => any;
      }
    | ParamType;
};

/**
 * Infer param object type from config
 */
export type InferParams<Config extends RouteParamConfig | undefined> =
  Config extends any
    ? Config extends RouteParamConfig
      ? {
          [K in keyof Config]: Config[K] extends {
            type: infer T;
            optional: true;
          }
            ? T extends ParamType
              ? ParamTypeMap[T] | undefined
              : never
            : Config[K] extends { type: infer T }
              ? T extends ParamType
                ? ParamTypeMap[T]
                : never
              : Config[K] extends ParamType
                ? ParamTypeMap[Config[K]]
                : never;
        }
      : Record<string, never>
    : never;

/**
 * Route metadata
 */
export type RouteMeta = Record<string, any>;

/**
 * Route definition
 */
export type RouteDefinition<
  TPath extends string = string,
  TParams extends RouteParamConfig = RouteParamConfig,
  TMeta extends RouteMeta = RouteMeta,
> = {
  path: TPath;
  params?: TParams;
  meta?: TMeta;
  guards?: string[];
  loader?: (context: GuardContext) => Promise<any>;
  children?: RouteConfig;
};

/**
 * Route configuration object
 */
export type RouteConfig = {
  [routeName: string]: RouteDefinition;
};

/**
 * Utility type to flatten nested route configurations into a single-level mapping
 * with dotted keys (e.g., 'products.details').
 */
export type FlattenRoutes<T extends RouteConfig, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends { children: infer C }
    ? C extends RouteConfig
      ? { [P in `${Prefix}${K}`]: T[K] } | FlattenRoutes<C, `${Prefix}${K}.`>
      : { [P in `${Prefix}${K}`]: T[K] }
    : { [P in `${Prefix}${K}`]: T[K] };
}[keyof T & string];

/**
 * Helper to extract a Union to an Intersection to merge the flattened routes.
 */
type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (
  k: infer I,
) => void
  ? I
  : never;

/**
 * The final flattened type mapping.
 */
export type FlatRouteMap<T extends RouteConfig> = UnionToIntersection<
  FlattenRoutes<T>
>;

/**
 * Helper to extract params from a flattened route definition
 */
type ParamsFromRoute<T> = T extends { params: infer P }
  ? P extends RouteParamConfig
    ? [params: InferParams<P>]
    : []
  : [];

/**
 * Route info returned for the current route
 */
export type RouteInfo = {
  name: string;
  path: string;
  params: Record<string, any>;
  query: Record<string, any>;
  meta: RouteMeta;
};

/**
 * Guard results
 */
export type GuardResult =
  | { allowed: true }
  | { allowed: false; redirect?: string; reason?: string };

/**
 * Guard execution context
 */
export type GuardContext<TContext = any> = {
  route: string;
  params: Record<string, any>;
  query?: Record<string, any>;
  meta?: RouteMeta;
  context?: TContext;
};

/**
 * Route guard definition
 */
export type RouteGuard<TContext = any> = {
  name: string;
  execute: (context: GuardContext<TContext>) => Promise<GuardResult>;
};

/**
 * Navigation options
 */
export type NavigationOptions = {
  state?: any;
  scroll?: boolean;
  shallow?: boolean;
};

export interface SirouRouter<TConfig extends RouteConfig> {
  go<TRoute extends keyof FlatRouteMap<TConfig>>(
    route: TRoute,
    ...params: ParamsFromRoute<FlatRouteMap<TConfig>[TRoute]>
  ): Promise<void>;

  replace<TRoute extends keyof FlatRouteMap<TConfig>>(
    route: TRoute,
    ...params: ParamsFromRoute<FlatRouteMap<TConfig>[TRoute]>
  ): Promise<void>;

  build<TRoute extends keyof FlatRouteMap<TConfig>>(
    route: TRoute,
    ...params: ParamsFromRoute<FlatRouteMap<TConfig>[TRoute]>
  ): string;

  back(): Promise<void>;
  current(): RouteInfo | null;
  canGoBack(): boolean;
  registerGuard(guard: RouteGuard): void;
  subscribe(listener: (location: Location) => void): Unsubscribe;
  getHistory(): RouteInfo[];
  getLoaderData(routeName: string): any;
  getMeta<TRoute extends keyof FlatRouteMap<TConfig>>(
    route: TRoute,
  ): FlatRouteMap<TConfig>[TRoute] extends { meta: infer M } ? M : RouteMeta;
  checkGuards<TRoute extends keyof FlatRouteMap<TConfig>>(
    route: TRoute,
    ...params: ParamsFromRoute<FlatRouteMap<TConfig>[TRoute]>
  ): Promise<GuardResult>;
}

export interface SirouAdapter {
  navigate(
    url: string,
    options?: NavigationOptions,
    routeName?: string,
    params?: Record<string, any>,
  ): Promise<void>;

  replace(
    url: string,
    options?: NavigationOptions,
    routeName?: string,
    params?: Record<string, any>,
  ): Promise<void>;

  back(): Promise<void>;

  getCurrentLocation(): Location;

  subscribe(listener: LocationListener): Unsubscribe;

  canGoBack(): boolean;
}

/**
 * Location object
 */
export type Location = {
  pathname: string;
  search: string;
  hash: string;
  state?: any;
};

export type LocationListener = (location: Location) => void;
export type Unsubscribe = () => void;
