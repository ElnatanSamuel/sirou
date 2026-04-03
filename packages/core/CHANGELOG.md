# @sirou/core

## 1.1.2

### Automated Versioning

- **Unblocked Release**: Resolved a terminal hang issue with `changesets` by implementing a custom `npm run changeset:add "message"` command that bypasses interactive prompts.
- **Version Bump**: Successfully bumped all packages to `1.1.2` through automated non-interactive runs.
- **Clean Execution**: Fixed root `package.json` configurations to eliminate Node.js ESM warnings during the release process.

### Patch Changes

- Initial stabilization release

## 1.1.1

### Patch Changes

- Stabilizing guard logic across all adapters and improving documentation.
  - Fixed infinite loop in Svelte `setupSirouGuards`.
  - Resolved router recreation bug in Next.js.
  - Standardized `SirouGuard` redirect logic in React.
  - Added `useSirouParams` alias in React package.
  - Comprehensive documentation overhaul with improved visual fidelity.

## 1.1.0

### Minor Changes

- Added expo guarding for expo router
