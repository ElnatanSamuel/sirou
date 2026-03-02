# @sirou/next

The Next.js adapter for Sirou. Supports both the **App Router** (Next.js 13+) and the **Pages Router**, providing type-safe navigation, middleware utilities, and server-side route helpers.

## Installation

```bash
npm install @sirou/next @sirou/core
```

---

## Setup

### App Router (Next.js 13+)

Create a client component to provide the router context:

```tsx
// app/providers.tsx
"use client";
import { SirouNextProvider } from "@sirou/next";
import { routes } from "@/routes";

export function Providers({ children }: { children: React.ReactNode }) {
  return <SirouNextProvider config={routes}>{children}</SirouNextProvider>;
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

### `SirouNextProvider`

Context provider for App Router. Wraps `next/navigation` internally.

---

### `useSirouNextRouter()`

Returns the Sirou router instance backed by `next/navigation`.

```tsx
"use client";
import { useSirouNextRouter } from "@sirou/next";

const router = useSirouNextRouter<typeof routes>();
router.go("dashboard");
```

---

### `buildUrl(routeName, params?)`

Server-safe URL builder. Can be used in Server Components, `generateMetadata`, and API routes.

```typescript
import { buildUrl } from "@sirou/next";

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

### `createSirouMiddleware(config)`

Creates a Next.js middleware function that runs Sirou guards on the edge.

```typescript
// middleware.ts
import { createSirouMiddleware } from "@sirou/next";
import { routes } from "./routes";

export const middleware = createSirouMiddleware(routes, {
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

### `SirouLink` (Next.js)

Type-safe link component using `next/link` under the hood.

```tsx
import { SirouLink } from "@sirou/next";

<SirouLink to="user" params={{ id: "abc" }} prefetch>
  View Profile
</SirouLink>;
```

---

## License

MIT
