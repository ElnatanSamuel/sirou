# @axion/svelte

The SvelteKit adapter for Axion. Integrates with SvelteKit's `goto` and `page` store to provide type-safe routing in Svelte applications.

## Installation

```bash
npm install @axion/svelte @axion/core
```

---

## Setup

```typescript
// src/lib/router.ts
import { createAxionSvelteRouter } from "@axion/svelte";
import { routes } from "./routes";

export const router = createAxionSvelteRouter(routes);
```

```svelte
<!-- src/routes/+layout.svelte -->
<script>
  import { setupAxionGuards } from '@axion/svelte';
  import { router } from '$lib/router';

  setupAxionGuards(router, {
    auth: async ({ meta }) => {
      const session = await getSession();
      if (!session && meta?.requiresAuth) {
        return { allowed: false, redirect: '/login' };
      }
      return { allowed: true };
    },
  });
</script>

<slot />
```

---

## API Reference

### `createAxionSvelteRouter(config)`

Creates an Axion router instance backed by SvelteKit's `goto` and `page` store.

```typescript
import { createAxionSvelteRouter } from "@axion/svelte";
const router = createAxionSvelteRouter(routes);
```

---

### `setupAxionGuards(router, guards)`

Registers named guards on the router.

```typescript
setupAxionGuards(router, {
  auth: async (context) => {
    // ...
    return { allowed: true };
  },
});
```

---

### Using the Router in Components

```svelte
<script>
  import { router } from '$lib/router';

  function goHome() {
    router.go('home');
  }
</script>

<button on:click={goHome}>Go Home</button>
```

---

### `useAxionSvelteRoute()`

A Svelte store that reactively tracks the current route.

```svelte
<script>
  import { useAxionSvelteRoute } from '@axion/svelte';
  const currentRoute = useAxionSvelteRoute();
</script>

<p>Current: {$currentRoute?.name}</p>
```

---

## License

MIT
