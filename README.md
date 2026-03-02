<p align="center">
  <img src="./assets/sirou-black.png" alt="Sirou" width="180" />
</p>

# Sirou

> **Define routes once. Navigate everywhere.**

Sirou is a **universal, type-safe routing engine** for the modern web and mobile ecosystem. Write your route schema once in TypeScript and get full type safety, automated navigation, and a consistent developer experience across React, Next.js, Svelte, and React Native.

[![npm version](https://img.shields.io/npm/v/@sirou/core.svg)](https://www.npmjs.com/package/@sirou/core)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![Website](https://img.shields.io/badge/Website-sirou.vercel.app-black)](https://sirou.vercel.app)

---

## Why Sirou?

In large-scale applications, routing logic grows fragmented across multiple files, frameworks, and platforms. A typo in a route name causes a runtime crash, not a compile error. Sirou solves this by making your entire routing system a **centralized, typed schema**.

| Problem                                | Sirou Solution                          |
| :------------------------------------- | :-------------------------------------- |
| Typos in route names crash at runtime  | TypeScript catches them at compile time |
| Route params are untyped `string`      | Full param type inference & validation  |
| Different navigation APIs per platform | One `router.go()` call works everywhere |
| Data fetching is separate from routing | Integrated Data Loaders                 |
| No visibility into navigation state    | Built-in DevTools panel                 |

---

## Features

- **End-to-End Type Safety** — Catch routing errors at compile-time, not runtime
- **Universal** — React, Next.js, Svelte, React Native — one schema
- **High-Performance Radix Trie** — O(log n) route matching at microscale latency
- **Logic Guards** — Async, composable authentication and authorization
- **Data Loaders** — Pre-fetch data before a route renders
- **DevTools** — Real-time visual debugging panel for route state
- **Wildcard / 404 Routes** — Catch-all route support with priority matching
- **Analytics Hooks** — Automated route change tracking
- **Breadcrumb Generation** — Automatic breadcrumb builder from route hierarchy

---

## Packages

| Package                                          | Description                                          |
| :----------------------------------------------- | :--------------------------------------------------- |
| [`@sirou/core`](./packages/core)                 | Core engine, Radix Trie matcher, type system, guards |
| [`@sirou/react`](./packages/react)               | React adapter, hooks, DevTools, Data Loaders         |
| [`@sirou/nextjs`](./packages/nextjs)             | Next.js App Router & Middleware adapter              |
| [`@sirou/svelte`](./packages/svelte)             | SvelteKit adapter with reactive stores               |
| [`@sirou/react-native`](./packages/react-native) | React Navigation v6+ integration                     |

---

## Installation

```bash
# Install the core engine
npm install @sirou/core

# Install the adapter for your platform
npm install @sirou/react           # React / Vite
npm install @sirou/nextjs          # Next.js (App Router)
npm install @sirou/svelte          # SvelteKit
npm install @sirou/react-native    # React Native
```

---

## Quick Start

### 1. Define Your Routes

```typescript
// src/routes.ts
import { defineRoutes } from "@sirou/core";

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
        loaders: {
          product: async ({ params }) => {
            const res = await fetch(`/api/products/${params.productId}`);
            return res.json();
          },
        },
      },
    },
  },
  notFound: { path: "*" },
});
```

### 2. Set Up the Provider (React)

```tsx
// src/main.tsx
import { SirouProvider, createBrowserRouter } from "@sirou/react";
import { routes } from "./routes";

const router = createBrowserRouter(routes);

function App() {
  return (
    <SirouProvider router={router}>
      <YourApp />
    </SirouProvider>
  );
}
```

### 3. Navigate with Full Type Safety

```tsx
import { useSirouRouter } from "@sirou/react";

function Nav() {
  const router = useSirouRouter();

  return (
    <nav>
      <button onClick={() => router.go("home")}>Home</button>
      {/* TypeScript error if 'id' is missing or of the wrong type */}
      <button onClick={() => router.go("user", { id: "abc123" })}>
        Profile
      </button>
    </nav>
  );
}
```

### 4. Access Pre-Fetched Data

```tsx
import { useRouteData } from "@sirou/react";

function ProductDetails() {
  const { product } = useRouteData("products.details");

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
router.registerGuard({
  name: "auth",
  execute: async ({ meta }) => {
    const isLoggedIn = await checkSession();
    if (!isLoggedIn && meta.requiresAuth) {
      return { allowed: false, redirect: "/login" };
    }
    return { allowed: true };
  },
});
```

---

## Troubleshooting

### Route Guards not firing?

1. **Use `router.go()`**: Guards only execute when navigating via the Sirou router. If you use native components (like `navigation.navigate` in RN or `<a>` tags in React), Sirou cannot intercept the request.
2. **Initial Route**: Sirou now protects the initial route upon app startup. Ensure your guards are registered before the first render.
3. **Redirects**: If a guard redirects to a URL string (e.g., `return { allowed: false, redirect: '/login' }`), Sirou will automatically map this to the corresponding internal route name.

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and open a pull request.

---

## Community

- 🌐 Website: [sirou.vercel.app](https://sirou.vercel.app)
- 📧 Contact: [elnatansamuel25@gmail.com](mailto:elnatansamuel25@gmail.com)
- 🐛 Issues: [GitHub Issues](https://github.com/ElnatanSamuel/sirou/issues)

---

## License

MIT © Sirou Contributors
