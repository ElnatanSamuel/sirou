# Contributing to Sirou

Thank you for your interest in contributing! This guide will help you get set up and make your first contribution.

## Monorepo Structure

```
sirou/
  packages/
    core/            @sirou/core       — Headless routing engine & Radix Trie
    react/           @sirou/react      — React hooks, provider, DevTools
    nextjs/          @sirou/nextjs     — Next.js App Router adapter
    svelte/          @sirou/svelte     — SvelteKit adapter
    react-native/    @sirou/react-native — React Navigation bridge

```

## Development Setup

```bash
# 1. Clone the repository
git clone https://github.com/ElnatanSamuel/sirou.git
cd sirou

# 2. Install all dependencies (uses npm workspaces)
npm install

# 3. Build all packages
npm run build

# 4. Run the full test suite
npm run test

# 5. Start the example app
cd examples/react-basic
npm run dev
```

## Making Changes

1. **Fork** the repository and create a feature branch:
   ```bash
   git checkout -b feat/my-awesome-feature
   ```
2. **Make your changes** inside the relevant `packages/` directory.
3. **Write tests** for any new or changed behaviour.
4. **Build** to verify everything compiles cleanly:
   ```bash
   npm run build
   ```
5. **Run tests** to ensure nothing is broken:
   ```bash
   npm run test
   ```
6. **Commit** with a clear, conventional message and open a Pull Request.

## Code Style

- TypeScript strict mode is enforced across all packages.
- Run `npm run format` before committing (uses Prettier).
- Run `npm run lint` to check for any lint errors.
- All public APIs must have JSDoc comments.

## Documentation

If your change adds or modifies any public API, update the corresponding file in `docs/`.

## Pull Request Guidelines

- Keep PRs focused on a single concern.
- Link to any related issues in the PR description.
- Ensure all CI checks pass before requesting review.
- The PR title should follow Conventional Commits: `feat:`, `fix:`, `docs:`, `chore:` etc.

## Reporting Issues

Please use [GitHub Issues](https://github.com/ElnatanSamuel/sirou/issues) to report bugs or request features.

For security vulnerabilities, do **not** open a public issue — see [SECURITY.md](./SECURITY.md).

For general questions, reach out at [elnatansamuel25@gmail.com](mailto:elnatansamuel25@gmail.com).
