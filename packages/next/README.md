# @axion/next

The Next.js adapter for Axion. Supports both the **App Router** (Next.js 13+) and the **Pages Router**, providing type-safe navigation, middleware utilities, and server-side route helpers.

## Installation

```bash
npm install @axion/next @axion/core
```

---

## Setup

### App Router (Next.js 13+)

Create a client component to provide the router context:

```tsx
// app/providers.tsx
"use client";
import { AxionNextProvider } from "@axion/next";
import { routes } from "@/routes";

export function Providers({ children }: { children: React.ReactNode }) {
  return <AxionNextProvider config={routes}>{children}</AxionNextProvider>;
}
```

```tsx
// app/layout.tsx
import { Providers } from "./providers";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

---

## API Reference

### `AxionNextProvider`

Context provider for App Router. Wraps `next/navigation` internally.

---

### `useAxionNextRouter()`

Returns the Axion router instance backed by `next/navigation`.

```tsx
"use client";
import { useAxionNextRouter } from "@axion/next";

const router = useAxionNextRouter<typeof routes>();
router.go("dashboard");
```

---

### `buildUrl(routeName, params?)`

Server-safe URL builder. Can be used in Server Components, `generateMetadata`, and API routes.

```typescript
import { buildUrl } from "@axion/next";

// In generateMetadata
export async function generateMetadata({ params }) {
  return {
    alternates: {
      canonical: buildUrl("products.details", { productId: params.id }),
    },
  };
}
```

---

### `createAxionMiddleware(config)`

Creates a Next.js middleware function that runs Axion guards on the edge.

```typescript
// middleware.ts
import { createAxionMiddleware } from "@axion/next";
import { routes } from "./routes";

export const middleware = createAxionMiddleware(routes, {
  guards: {
    auth: async ({ request }) => {
      const token = request.cookies.get("token");
      if (!token) return { allowed: false, redirect: "/login" };
      return { allowed: true };
    },
  },
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
```

---

### `AxionLink` (Next.js)

Type-safe link component using `next/link` under the hood.

```tsx
import { AxionLink } from "@axion/next";

<AxionLink to="user" params={{ id: "abc" }} prefetch>
  View Profile
</AxionLink>;
```

---

## License

MIT
