# @axion/react

The React adapter for Axion. Provides a context provider, hooks, components, and DevTools for building type-safe, data-driven React applications.

## Installation

```bash
npm install @axion/react @axion/core react-router-dom
```

---

## Setup

Wrap your app with `AxionRouterProvider` inside a `BrowserRouter`:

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

---

## API Reference

### `AxionRouterProvider`

The context provider that initializes the Axion router and makes it available to all child components.

**Props:**

| Prop       | Type          | Description                             |
| ---------- | ------------- | --------------------------------------- |
| `config`   | `RouteConfig` | Your route schema from `defineRoutes()` |
| `children` | `ReactNode`   | Your application tree                   |

---

### Hooks

#### `useAxionRouter<T>()`

Returns the fully typed router instance. Pass `typeof routes` as the generic to get type-safe navigation.

```tsx
import { useAxionRouter } from "@axion/react";
import { routes } from "./routes";

const router = useAxionRouter<typeof routes>();

// TypeScript knows 'user' requires { id: string }
router.go("user", { id: "abc" });

// Build a URL without navigating
const url = router.build("user", { id: "abc" }); // => '/user/abc'
```

---

#### `useRouteParams<T>(routeName)`

Returns the typed params for the specified route. Throws if called outside the correct route context.

```tsx
import { useRouteParams } from "@axion/react";
import { routes } from "./routes";

// Inside a component rendered at /user/:id
const { id } = useRouteParams<typeof routes>("user");
// id is typed as `string`
```

---

#### `useRouteData<T>()`

Returns the pre-fetched data from the current route's `loader`. Returns `undefined` while loading.

```tsx
import { useRouteData } from "@axion/react";

type Product = { name: string; price: string };

function ProductPage() {
  const product = useRouteData<Product>();

  if (!product) return <p>Loading...</p>;
  return (
    <h1>
      {product.name} — {product.price}
    </h1>
  );
}
```

---

#### `useAxionRoute()`

Returns the `RouteInfo` object for the currently active route, updating reactively on navigation.

```tsx
import { useAxionRoute } from "@axion/react";

const route = useAxionRoute();
console.log(route?.name); // e.g., 'products.details'
console.log(route?.params); // e.g., { productId: 'abc' }
console.log(route?.meta); // e.g., { title: 'Product Details' }
```

---

#### `useRouteTitle(fallback?)`

Automatically syncs `document.title` with the `meta.title` of the current route.

```tsx
// In your root layout
useRouteTitle("My App"); // Fallback if route has no title
```

---

#### `useRouteAnalytics(callback, deps?)`

Fires a callback on every route change. Perfect for analytics integrations.

```tsx
useRouteAnalytics((routeInfo) => {
  window.gtag("event", "page_view", {
    page_title: routeInfo.meta.title,
    page_path: routeInfo.path,
  });
});
```

---

#### `useBreadcrumbs()`

Returns an array of breadcrumb objects for the current path.

```tsx
const crumbs = useBreadcrumbs();
// => [{ label: 'Products', path: '/products' }, { label: 'Details', path: '/products/abc' }]

return (
  <nav>
    {crumbs.map((c) => (
      <a key={c.path} href={c.path}>
        {c.label}
      </a>
    ))}
  </nav>
);
```

---

### Components

#### `AxionLink`

A type-safe link component. TypeScript will error if you pass incorrect params.

```tsx
import { AxionLink } from "@axion/react";

<AxionLink to="user" params={{ id: "abc" }}>
  View Profile
</AxionLink>;
```

---

#### `AxionGuard`

A component that checks guards before rendering its children via `<Outlet />`. Use it in your route configuration.

```tsx
import { AxionGuard } from '@axion/react';

// In your React Router route config:
{
  path: '/dashboard',
  element: <AxionGuard routeName="dashboard" />,
  children: [
    { index: true, element: <DashboardPage /> },
  ],
}
```

---

#### `AxionDevTools`

A floating panel for real-time debugging of route state. Add it once at the root of your app.

```tsx
import { AxionDevTools } from "@axion/react";

function App() {
  return (
    <>
      <YourApp />
      {process.env.NODE_ENV === "development" && <AxionDevTools />}
    </>
  );
}
```

**Features:**

- **Overview tab**: Current route name and path
- **History tab**: Full navigation history
- **Params tab**: Current route params and query
- **Meta tab**: Route metadata object

---

## License

MIT
