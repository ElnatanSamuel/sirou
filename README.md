# Axion

> **Define routes once. Navigate everywhere.**

Axion is a **universal, type-safe route management library** for the modern web and mobile ecosystem. Write your route schema once in TypeScript and get full type safety, automated navigation, and a consistent developer experience across React, Next.js, Svelte, React Native, and Flutter.

[![npm version](https://img.shields.io/npm/v/@axion/core.svg)](https://www.npmjs.com/package/@axion/core)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)

---

## Why Axion?

In large applications, routing logic is scattered across multiple files, frameworks, and platforms. A typo in a route name causes a runtime crash, not a compile error. Axion solves this by making your entire routing system a **single source of truth**.

| Problem                                | Axion Solution                          |
| -------------------------------------- | --------------------------------------- |
| Typos in route names crash at runtime  | TypeScript catches them at compile time |
| Params are untyped `string`            | Full param type inference & validation  |
| Different APIs for web vs. mobile      | One `router.go()` call works everywhere |
| No visibility into navigation state    | Built-in DevTools panel                 |
| Data fetching is separate from routing | Integrated Data Loaders                 |

---

## Features

- 🛡️ **End-to-End Type Safety** — Catch routing errors at compile-time, not runtime
- 🌍 **Universal** — React, Next.js, Svelte, React Native, Flutter — one schema
- ⚡ **High-Performance Trie Matcher** — O(log n) route matching
- 🚦 **Route Guards** — Async, composable authentication and authorization
- 📦 **Data Loaders** — Fetch data before a route renders, integrated into the guard system
- 🔍 **DevTools** — Real-time visual debugging panel for route state
- 🧩 **Wildcard / 404 Routes** — Catch-all route support with priority matching
- 📊 **Analytics Hooks** — Automated route change tracking
- 🛠️ **Powerful CLI** — Scaffold, validate, export, and generate docs from the terminal
- 📄 **Docs Generator** — `axion docs` creates an interactive HTML route reference portal

---

## Packages

| Package                                          | Description                                    |
| ------------------------------------------------ | ---------------------------------------------- |
| [`@axion/core`](./packages/core)                 | Core engine, Trie matcher, type system, guards |
| [`@axion/react`](./packages/react)               | React adapter, hooks, DevTools, Data Loaders   |
| [`@axion/next`](./packages/next)                 | Next.js App Router & Pages Router adapter      |
| [`@axion/svelte`](./packages/svelte)             | SvelteKit adapter                              |
| [`@axion/react-native`](./packages/react-native) | React Navigation v6+ integration               |
| [`@axion/cli`](./packages/cli)                   | CLI tool for init, validate, export, docs      |
| `axion_flutter`                                  | Dart/Flutter bridge via JSON schema            |

---

## Installation

```bash
# Install the core package
npm install @axion/core

# Install the adapter for your platform
npm install @axion/react        # React / Vite
npm install @axion/next         # Next.js
npm install @axion/svelte       # SvelteKit
npm install @axion/react-native # React Native

# Install the CLI globally
npm install -g @axion/cli
```

---

## Quick Start

### 1. Define Your Routes

```typescript
// src/routes.ts
import { defineRoutes } from "@axion/core";

export const routes = defineRoutes({
  home: {
    path: "/",
    meta: { title: "Home" },
  },
  user: {
    path: "/user/:id",
    params: { id: "string" },
    meta: { title: "User Profile", requiresAuth: true },
    guards: ["auth"],
  },
  products: {
    path: "/products",
    children: {
      details: {
        path: "/:productId",
        params: { productId: "string" },
        loader: async ({ params }) => {
          const res = await fetch(`/api/products/${params.productId}`);
          return res.json();
        },
      },
    },
  },
  notFound: {
    path: "*",
  },
});
```

### 2. Set Up the Provider (React)

```tsx
// src/main.tsx
import { BrowserRouter } from "react-router-dom";
import { AxionRouterProvider } from "@axion/react";
import { routes } from "./routes";

function App() {
  return (
    <BrowserRouter>
      <AxionRouterProvider config={routes}>
        <YourApp />
      </AxionRouterProvider>
    </BrowserRouter>
  );
}
```

### 3. Navigate with Full Type Safety

```tsx
import { useAxionRouter } from "@axion/react";
import { routes } from "./routes";

function Nav() {
  const router = useAxionRouter<typeof routes>();

  return (
    <nav>
      <button onClick={() => router.go("home")}>Home</button>
      {/* TypeScript error if 'id' is missing or wrong type */}
      <button onClick={() => router.go("user", { id: "abc123" })}>
        Profile
      </button>
    </nav>
  );
}
```

### 4. Access Pre-Fetched Data

```tsx
import { useRouteData } from "@axion/react";

function ProductDetails() {
  const product = useRouteData<{ name: string; price: string }>();
  if (!product) return <p>Loading...</p>;
  return (
    <h1>
      {product.name} — {product.price}
    </h1>
  );
}
```

---

## Route Guards

Guards are async functions that run before navigation. They can allow, block, or redirect.

```typescript
import { createRouter } from "@axion/core";

const router = createRouter(routes, adapter);

router.registerGuard({
  name: "auth",
  execute: async ({ route, meta }) => {
    const isLoggedIn = await checkSession();
    if (!isLoggedIn) {
      return { allowed: false, redirect: "/login" };
    }
    return { allowed: true };
  },
});
```

---

## CLI

```bash
# Scaffold a new project
axion init

# Validate your route schema
axion validate --file src/routes.ts

# Export schema to JSON (for Flutter/native bridges)
axion export --output routes.json

# Generate an interactive HTML docs portal
axion docs --output axion-docs.html
```

---

## Documentation

Full documentation is available in the [`docs/`](./docs) directory:

- [Getting Started](./docs/getting-started.md)
- [Core Concepts](./docs/core-concepts.md)
- [API Reference](./docs/api-reference.md)
- [Route Guards](./docs/guards.md)
- [Data Loaders](./docs/data-loaders.md)
- [Adapters](./docs/adapters.md)
- [CLI Reference](./docs/cli.md)
- [Advanced Patterns](./docs/advanced.md)
- [Migrating from React Router](./docs/migration.md)

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and open a pull request.

---

## License

MIT © Axion Contributors
