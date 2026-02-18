import { writeFileSync } from "fs";
import { resolve } from "path";
import { JSONExporter } from "../src/exporter.js";
import { routes } from "../examples/routes.js";

const exporter = new JSONExporter();
const json = exporter.export(routes);
const outputPath = resolve(process.cwd(), "routes.json");

writeFileSync(outputPath, JSON.stringify(json, null, 2));
console.log(`Routes exported to ${outputPath}`);
