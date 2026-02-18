# @axion/react-native

The React Native adapter for Axion. Integrates with **React Navigation v6+** to provide type-safe navigation, deep linking, and a consistent routing API across web and mobile.

## Installation

```bash
npm install @axion/react-native @axion/core @react-navigation/native @react-navigation/stack
```

---

## Setup

```typescript
// src/router.ts
import { createAxionNativeRouter } from "@axion/react-native";
import { routes } from "./routes";

export const router = createAxionNativeRouter(routes);
```

```tsx
// App.tsx
import { NavigationContainer } from "@react-navigation/native";
import { AxionNativeProvider } from "@axion/react-native";
import { router } from "./router";

export default function App() {
  return (
    <NavigationContainer>
      <AxionNativeProvider router={router}>
        <RootNavigator />
      </AxionNativeProvider>
    </NavigationContainer>
  );
}
```

---

## API Reference

### `createAxionNativeRouter(config)`

Creates an Axion router instance backed by React Navigation.

```typescript
const router = createAxionNativeRouter(routes);
```

---

### `useAxionNativeRouter()`

Returns the router instance in any component.

```tsx
import { useAxionNativeRouter } from "@axion/react-native";

const router = useAxionNativeRouter<typeof routes>();
router.go("profile", { id: "user123" });
```

---

### `useAxionParams(routeName)`

Returns typed params for the current screen.

```tsx
import { useAxionParams } from "@axion/react-native";

function ProfileScreen() {
  const { id } = useAxionParams("profile");
  return <Text>User: {id}</Text>;
}
```

---

### `generateDeepLinkConfig(config)`

Automatically generates a React Navigation `linking` configuration from your route schema. This enables deep linking without manual configuration.

```typescript
import { generateDeepLinkConfig } from '@axion/react-native';
import { routes } from './routes';

const linking = {
  prefixes: ['myapp://', 'https://myapp.com'],
  config: generateDeepLinkConfig(routes),
};

// Pass to NavigationContainer
<NavigationContainer linking={linking}>
```

---

## License

MIT
