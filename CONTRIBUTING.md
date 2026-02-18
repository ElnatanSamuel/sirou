# Contributing to Axion

Thank you for your interest in contributing! This guide will help you get set up.

## Monorepo Structure

```
axion/
  packages/
    core/          @axion/core
    react/         @axion/react
    next/          @axion/next
    svelte/        @axion/svelte
    react-native/  @axion/react-native
    cli/           @axion/cli
  docs/
    docs.md        Full documentation source
```

## Development Setup

```bash
# Clone the repo
git clone https://github.com/axion-js/axion.git
cd axion

# Install dependencies
npm install

# Build all packages
npm run build

# Run all tests
npm run test
```

## Making Changes

1. **Fork** the repository and create a branch: `git checkout -b feat/my-feature`
2. **Make your changes** in the relevant `packages/` directory
3. **Add tests** for any new functionality
4. **Build** to verify: `npm run build`
5. **Test** to verify: `npm run test`
6. **Add a changeset** to describe your change:
   ```bash
   npm run changeset
   ```
7. **Commit** and open a Pull Request

## Changesets

This project uses [Changesets](https://github.com/changesets/changesets) for versioning and changelogs. Every PR that changes package behavior must include a changeset.

```bash
# Add a changeset (interactive)
npm run changeset

# This will ask:
# - Which packages changed?
# - Is it a patch / minor / major bump?
# - What's the summary for the changelog?
```

## Publishing (Maintainers Only)

```bash
# 1. Version all packages based on pending changesets
npm run version-packages

# 2. Build and publish to npm
npm run release
```

## Code Style

- TypeScript strict mode is enforced
- Run `npm run format` before committing (uses Prettier)
- Run `npm run lint` to check for lint errors

## Reporting Issues

Please use [GitHub Issues](https://github.com/axion-js/axion/issues) to report bugs or request features.
