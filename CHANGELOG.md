# Changelog

All notable changes to the Sirou packages are documented here.

This project adheres to [Semantic Versioning](https://semver.org/).

---

## [1.2.0] — 2026-03-01

### @sirou/docs-formatter

- ✨ **Changelog Component** — New `<Changelog />` component for rendering version history with typed badges (`New`, `Improved`, `Fixed`, `Breaking`).
- ✨ **Mermaid Diagrams** — Full support for `mermaid` code block rendering via the `<Mermaid />` component.
- 🔧 **Sidebar Redesign** — Replaced search bar with an `npm install` button; added serif Changelog header.
- 🔧 **RightNav** — Right-side table of contents is now hidden on the Changelog page for a cleaner read.
- 📝 **Total Documentation Overhaul** — All pages in `docs/` rewritten in a professional, visual-heavy style inspired by Better Auth, with Mermaid diagrams throughout.

### Documentation Structure

- `docs/getting-started/` — Introduction, Installation, Quick Start, Comparison
- `docs/core/` — Radix Trie, Navigation Lifecycle, Headless Engine, Logic Guards, Data Loaders
- `docs/adapters/` — React, Next.js, React Native, Svelte
- `docs/changelog.md` — New dedicated Changelog page

---

## [1.1.0] — 2026-02-25

### @sirou/core

- ✨ **Data Loaders** — Integrated `loaders` key in `defineRoutes()` for pre-fetching data before navigation commits.
- ✨ **Wildcard Routes** — Full `*` wildcard/catch-all route support in the Radix Trie with priority matching.
- 🔧 **Trie Optimization** — Improved matching performance for deeply nested route trees.

### @sirou/react

- ✨ **`useRouteData()`** — Hook to access pre-fetched loader data within components.
- ✨ **`SirouDevTools`** — Real-time route debugging panel with route state and guard trace.
- 🔧 **`useBreadcrumbs()`** — Automatic breadcrumb generation from route hierarchy.
- 🔧 **`useRouteTitle()`** — Automatic `document.title` sync on route changes.

### @sirou/nextjs

- ✨ **App Router Support** — Full integration with Next.js 14+ App Router.
- ✨ **Middleware Bridge** — `createSirouMiddleware()` for running guards at the Edge.
- ✨ **`buildUrl()` server-safe** — Generate typed URLs in Server Components and Actions.

### @sirou/svelte

- ✨ **Reactive Stores** — `$router`, `$params`, and `$page` stores for seamless Svelte reactivity.
- ✨ **SvelteKit Integration** — Drop-in support for SvelteKit page transitions and layouts.

### @sirou/react-native

- ✨ **React Navigation Bridge** — `createSirouNativeRouter()` backed by React Navigation v6.
- ✨ **Deep Linking** — `generateDeepLinkConfig()` maps your schema to native deep links automatically.

---

## [1.0.0] — 2026-01-15

### @sirou/core

- ✨ `defineRoutes()` with full TypeScript inference
- ✨ Radix Trie matcher with O(log n) performance
- ✨ Async guard system (`execute` + `redirect` support)
- ✨ `URLBuilder` for programmatic, type-safe URL generation
- ✨ `SchemaValidator` for runtime config validation
- ✨ `JSONExporter` for cross-platform schema export

### @sirou/react

- ✨ `SirouProvider` context provider
- ✨ `useSirouRouter()` — typed router instance
- ✨ `useRouteParams()` — typed route params
- ✨ `useSirouRoute()` — reactive current route info
- ✨ `useRouteAnalytics()` — route change tracking hook
- ✨ `SirouLink` — type-safe link component
- ✨ `SirouGuard` — guard-aware outlet component

### @sirou/nextjs

- ✨ `SirouNextProvider` for App Router
- ✨ `useSirouNextRouter()` hook

### @sirou/svelte

- ✨ `createSirouSvelteRouter()` backed by SvelteKit
- ✨ `setupSirouGuards()` for guard registration

### @sirou/react-native

- ✨ `createSirouNativeRouter()` backed by React Navigation
- ✨ `SirouNativeProvider` context
- ✨ `useSirouParams()` typed params hook
