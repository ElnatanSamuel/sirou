#!/usr/bin/env node
// Simple publish script: bumps all packages to a new version and runs npm publish.
// Usage: node scripts/publish.js <patch|minor|major>

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const packagesDir = path.join(rootDir, "packages");

const bumpType = process.argv[2] || "patch";
if (!["patch", "minor", "major"].includes(bumpType)) {
  console.error("Usage: node scripts/publish.js <patch|minor|major>");
  process.exit(1);
}

function bumpVersion(current, type) {
  const [major, minor, patch] = current.split(".").map(Number);
  if (type === "major") return `${major + 1}.0.0`;
  if (type === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

const packages = fs
  .readdirSync(packagesDir)
  .filter((name) => fs.statSync(path.join(packagesDir, name)).isDirectory())
  .map((name) => ({
    name,
    pkgPath: path.join(packagesDir, name, "package.json"),
  }))
  .filter(({ pkgPath }) => fs.existsSync(pkgPath));

// Read all current versions
const pkgData = packages.map(({ name, pkgPath }) => {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  return { name, pkgPath, pkg };
});

const currentVersion = pkgData[0].pkg.version;
const newVersion = bumpVersion(currentVersion, bumpType);

console.log(`Bumping ${currentVersion} -> ${newVersion} (${bumpType})`);

// Write new version to all packages
for (const { pkgPath, pkg } of pkgData) {
  pkg.version = newVersion;

  // Also update internal sirou dependencies
  for (const dep of ["dependencies", "devDependencies", "peerDependencies"]) {
    if (pkg[dep]) {
      for (const key of Object.keys(pkg[dep])) {
        if (key.startsWith("@sirou/")) {
          pkg[dep][key] = `^${newVersion}`;
        }
      }
    }
  }

  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
  console.log(`  Updated ${pkg.name} -> ${newVersion}`);
}

// Build all packages
console.log("\nBuilding all packages...");
try {
  execSync("npm run build", { cwd: rootDir, stdio: "inherit" });
} catch {
  console.error("Build failed. Aborting publish.");
  process.exit(1);
}

// Publish each package
console.log("\nPublishing...");
for (const { pkgPath, pkg } of pkgData) {
  if (pkg.private) {
    console.log(`  Skipping ${pkg.name} (private)`);
    continue;
  }
  const pkgDir = path.dirname(pkgPath);
  try {
    execSync("npm publish --access public", { cwd: pkgDir, stdio: "inherit" });
    console.log(`  Published ${pkg.name}@${newVersion}`);
  } catch (err) {
    console.error(`  Failed to publish ${pkg.name}: ${err.message}`);
  }
}

console.log(`\nDone. All packages are at ${newVersion}.`);
