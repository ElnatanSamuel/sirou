# Axion CLI Reference

The Axion CLI (`axion`) is the primary tool for managing route schemas in multi-platform projects.

## Installation

```bash
npm install -g @axion/cli
```

## Root Commands

- `axion --version`: Show version number.
- `axion --help`: Show help for any command.

---

### `init`

Scaffolds a new Axion project.

**Usage:**

```bash
axion init [directory]
```

**Options:**

- `--typescript`: Use TypeScript (default).
- `--force`: Overwrite existing files.

---

### `validate`

Checks your route configuration for errors.

**Usage:**

```bash
axion validate <config-file>
```

**What it checks:**

1. **Duplicate Paths**: Ensures no two routes resolve to the same effective path.
2. **Missing Parameters**: Verifies that parameters defined in paths have corresponding configurations (if needed).
3. **Invalid Nested Routes**: Ensures children paths are correctly relative.
4. **Dead Links**: Identifies unreachable routes.

---

### `export`

Generates cross-platform route definitions.

**Usage:**

```bash
axion export <config-file> --output <path>
```

**Supported Formats:**

- `json` (Default): Standard JSON schema for Flutter/Native bridges.
- `typescript`: Bundles schema and types into a single file.

**Example:**

```bash
axion export src/routes.ts --format json --output assets/routes.json
```
