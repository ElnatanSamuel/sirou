# Changelog

All notable changes to Axion packages are documented here.

This project adheres to [Semantic Versioning](https://semver.org/) and uses [Changesets](https://github.com/changesets/changesets) for automated changelog generation.

---

## 1.0.0 — Initial Release (2024)

### @axion/core

- ✨ `defineRoutes()` with full TypeScript inference
- ✨ Radix Trie matcher with O(log n) performance
- ✨ Async guard system with redirect support
- ✨ Data Loaders — fetch data before navigation commits
- ✨ Wildcard / 404 route support with priority matching
- ✨ `SchemaValidator` for runtime config validation
- ✨ `JSONExporter` for cross-platform schema export
- ✨ `URLBuilder` for programmatic URL generation

### @axion/react

- ✨ `AxionRouterProvider` context provider
- ✨ `useAxionRouter()` — typed router instance
- ✨ `useRouteParams()` — typed route params
- ✨ `useRouteData()` — access pre-fetched loader data
- ✨ `useAxionRoute()` — reactive current route info
- ✨ `useRouteTitle()` — automatic document.title sync
- ✨ `useRouteAnalytics()` — route change tracking
- ✨ `useBreadcrumbs()` — automatic breadcrumb generation
- ✨ `AxionLink` — type-safe link component
- ✨ `AxionGuard` — guard-aware outlet component
- ✨ `AxionDevTools` — real-time route debugging panel

### @axion/next

- ✨ `AxionNextProvider` for App Router
- ✨ `useAxionNextRouter()` hook
- ✨ `buildUrl()` server-safe URL builder
- ✨ `createAxionMiddleware()` for edge guard execution
- ✨ `AxionLink` with `next/link` prefetching

### @axion/svelte

- ✨ `createAxionSvelteRouter()` backed by SvelteKit
- ✨ `setupAxionGuards()` for guard registration
- ✨ `useAxionSvelteRoute()` reactive store

### @axion/react-native

- ✨ `createAxionNativeRouter()` backed by React Navigation
- ✨ `AxionNativeProvider` context
- ✨ `useAxionNativeRouter()` hook
- ✨ `useAxionParams()` typed params hook
- ✨ `generateDeepLinkConfig()` automatic deep link setup

### @axion/cli

- ✨ `axion init` — scaffold starter routes.ts
- ✨ `axion validate` — schema validation
- ✨ `axion export` — JSON schema export
- ✨ `axion docs` — interactive HTML route portal generator
