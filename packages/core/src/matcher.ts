import { RouteDefinition, RouteConfig } from "./types.js";

export type TrieMatch = {
  route: RouteDefinition;
  name: string;
  params: Record<string, string>;
};

type TrieNode = {
  segment: string;
  children: Map<string, TrieNode>;
  route: RouteDefinition | null;
  routeName: string | null;
  isParam: boolean;
  paramName: string | null;
};

export class RouteTrie {
  private root: TrieNode = this.createNode("");

  insert(name: string, route: RouteDefinition, fullPath: string): void {
    const segments = fullPath.split("/").filter(Boolean);
    let node = this.root;

    for (const segment of segments) {
      const isParam = segment.startsWith(":");
      const isWildcard = segment === "*";
      const key = isParam ? ":param" : isWildcard ? "*" : segment;

      if (!node.children.has(key)) {
        node.children.set(key, this.createNode(segment));
      }

      node = node.children.get(key)!;
      if (isWildcard) break; // Wildcard is always terminal
    }

    node.route = route;
    node.routeName = name;
  }

  match(pathname: string): TrieMatch | null {
    const segments = pathname.split("/").filter(Boolean);
    let node = this.root;
    const params: Record<string, string> = {};

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];

      // Priority 1: Exact match
      if (node.children.has(segment)) {
        node = node.children.get(segment)!;
        continue;
      }

      // Priority 2: Param match
      if (node.children.has(":param")) {
        const paramNode = node.children.get(":param")!;
        if (paramNode.paramName) {
          params[paramNode.paramName] = segment;
        }
        node = paramNode;
        continue;
      }

      // Priority 3: Wildcard Match (Catch-all)
      if (node.children.has("*")) {
        node = node.children.get("*")!;
        return {
          route: node.route!,
          name: node.routeName!,
          params,
        };
      }

      return null;
    }

    // Exact path ended, check if current node has a route
    if (node.route && node.routeName) {
      return {
        route: node.route,
        name: node.routeName,
        params,
      };
    }

    // Check for terminal wildcard at this level
    if (node.children.has("*")) {
      const wildcardNode = node.children.get("*")!;
      return {
        route: wildcardNode.route!,
        name: wildcardNode.routeName!,
        params,
      };
    }

    return null;
  }

  private createNode(segment: string): TrieNode {
    const isParam = segment.startsWith(":");
    return {
      segment,
      children: new Map(),
      route: null,
      routeName: null,
      isParam,
      paramName: isParam ? segment.slice(1) : null,
    };
  }
}

export function populateTrie(
  trie: RouteTrie,
  config: RouteConfig,
  basePath = "",
): void {
  for (const [name, route] of Object.entries(config)) {
    const fullPath = basePath + route.path;
    trie.insert(name, route, fullPath);

    if (route.children) {
      populateTrie(trie, route.children, fullPath);
    }
  }
}

export function matchRoute(
  config: RouteConfig,
  pathname: string,
): TrieMatch | null {
  const trie = new RouteTrie();
  populateTrie(trie, config);
  return trie.match(pathname);
}
