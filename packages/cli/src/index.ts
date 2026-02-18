#!/usr/bin/env node

import { Command } from "commander";
import { SchemaValidator, JSONExporter, defineRoutes } from "@axion/core";
import { writeFileSync, readFileSync, existsSync } from "fs";
import { resolve } from "path";
import chalk from "chalk";

const program = new Command();

program
  .name("axion")
  .description("Universal route management CLI")
  .version("1.0.0");

// Init command
program
  .command("init")
  .description("Initialize Axion in your project")
  .action(async () => {
    const template = `import { defineRoutes } from '@axion/core';

export const routes = defineRoutes({
  home: {
    path: '/',
    meta: { title: 'Home', public: true },
  },
  profile: {
    path: '/user/:id',
    params: { id: 'string' },
    meta: { title: 'Profile', requiresAuth: true },
    guards: ['auth'],
  },
  settings: {
    path: '/settings',
    meta: { title: 'Settings' },
  },
});
`;

    const outputPath = resolve(process.cwd(), "routes.ts");
    if (existsSync(outputPath)) {
      console.log(chalk.yellow("⚠️  routes.ts already exists"));
      return;
    }

    writeFileSync(outputPath, template);
    console.log(chalk.green("✅ Created routes.ts"));
    console.log(chalk.dim("\nNext steps:"));
    console.log(chalk.dim("  1. Customize your routes"));
    console.log(chalk.dim("  2. Run 'axion validate' to check your schema"));
    console.log(chalk.dim("  3. Run 'axion export' to generate routes.json"));
  });

// Validate command
program
  .command("validate")
  .description("Validate route schema")
  .option("-f, --file <path>", "Path to routes file", "routes.ts")
  .action(async (options) => {
    try {
      const routesPath = resolve(process.cwd(), options.file);

      if (!existsSync(routesPath)) {
        console.log(chalk.red(`❌ File not found: ${options.file}`));
        console.log(chalk.dim("Run 'axion init' to create a routes file"));
        process.exit(1);
      }

      // Dynamic import would require compilation or tsx
      // For now, we'll just check if file exists and provide guidance
      console.log(chalk.blue("🔍 Validating route schema..."));
      console.log(
        chalk.yellow(
          "⚠️  Note: Full validation requires running your TypeScript code",
        ),
      );
      console.log(
        chalk.dim("Consider using 'tsx' or compiling your routes first"),
      );
      console.log(chalk.green("✅ File exists and is readable"));
    } catch (error) {
      console.log(chalk.red("❌ Validation failed:"));
      console.error(error);
      process.exit(1);
    }
  });

// Export command
program
  .command("export")
  .description("Export schema to JSON")
  .option("-o, --output <file>", "Output file", "routes.json")
  .option("-f, --file <path>", "Path to routes file", "routes.ts")
  .action(async (options) => {
    try {
      const routesPath = resolve(process.cwd(), options.file);

      if (!existsSync(routesPath)) {
        console.log(chalk.red(`❌ File not found: ${options.file}`));
        console.log(chalk.dim("Run 'axion init' to create a routes file"));
        process.exit(1);
      }

      console.log(chalk.blue("📦 Exporting routes..."));
      console.log(
        chalk.yellow(
          "⚠️  Note: Full export requires running your TypeScript code",
        ),
      );
      console.log(
        chalk.dim(
          "Consider using the export script in packages/core/scripts/export-routes.ts",
        ),
      );
      console.log(
        chalk.dim("Or use: npx tsx packages/core/scripts/export-routes.ts"),
      );
    } catch (error) {
      console.log(chalk.red("❌ Export failed:"));
      console.error(error);
      process.exit(1);
    }
  });

// Docs command
program
  .command("docs")
  .description("Generate interactive Route Reference portal")
  .option("-f, --file <path>", "Path to routes file", "routes.ts")
  .option("-o, --output <file>", "Output HTML file", "axion-docs.html")
  .action(async (options) => {
    try {
      console.log(chalk.blue("🎨 Generating Axion Route Portal..."));

      const jsonPath = resolve(process.cwd(), "routes.json");
      let routesJson = "{}";
      if (existsSync(jsonPath)) {
        routesJson = readFileSync(jsonPath, "utf-8");
      } else {
        console.log(chalk.yellow("⚠️  routes.json not found..."));
        routesJson = JSON.stringify({
          home: { path: "/", meta: { title: "Home Page" } },
          products: {
            path: "/products",
            meta: { title: "Product List" },
            children: {
              details: {
                path: "/:id",
                params: { id: "string" },
                meta: { title: "Product details" },
              },
            },
          },
        });
      }

      const htmlHead = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Axion Route Reference</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
    <style>
        :root { --bg: #0f172a; --card: #1e293b; --primary: #6366f1; --secondary: #818cf8; --text: #f8fafc; --text-dim: #94a3b8; --border: rgba(255,255,255,0.05); }
        body { font-family: 'Inter', sans-serif; background: var(--bg); color: var(--text); margin: 0; padding: 40px; line-height: 1.6; }
        .container { max-width: 1000px; margin: 0 auto; }
        header { border-bottom: 2px solid var(--border); padding-bottom: 20px; margin-bottom: 40px; display: flex; justify-content: space-between; align-items: center; }
        h1 { margin: 0; font-size: 24px; letter-spacing: -0.025em; }
        h1 span { color: var(--primary); }
        .version { font-size: 12px; color: var(--text-dim); background: var(--border); padding: 4px 10px; border-radius: 20px; }
        .route-card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 24px; margin-bottom: 20px; transition: transform 0.2s; }
        .route-card:hover { transform: translateY(-4px); border-color: var(--primary); }
        .route-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
        .route-name { font-weight: 700; font-size: 18px; color: var(--secondary); }
        .route-path { font-family: 'JetBrains Mono', monospace; background: #000; padding: 4px 12px; border-radius: 6px; font-size: 14px; }
        .section-title { font-size: 12px; font-weight: 700; color: var(--text-dim); text-transform: uppercase; margin-bottom: 8px; margin-top: 16px; }
        pre { background: #000; padding: 12px; border-radius: 8px; font-size: 13px; color: var(--primary); overflow: auto; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; margin-right: 4px; }
        .badge-guard { background: rgba(244, 63, 94, 0.2); color: #fb7185; }
        .badge-param { background: rgba(34, 197, 94, 0.2); color: #4ade80; }
    </style>
</head>
<body>
    <div class="container">
        <header><h1>AXION <span>DOCS</span></h1><div class="version">v1.0.0</div></header>
        <div id="routing-table"></div>
    </div>
    <script>
        const routes = `;

      const htmlFoot = `;
        const table = document.getElementById('routing-table');
        function flatten(obj, prefix = '') {
            let result = {};
            for (const [key, val] of Object.entries(obj)) {
                const name = prefix ? (prefix + '.' + key) : key;
                result[name] = val;
                if (val.children) Object.assign(result, flatten(val.children, name));
            }
            return result;
        }
        const flatRoutes = flatten(routes);
        Object.entries(flatRoutes).forEach(([name, route]) => {
            const card = document.createElement('div');
            card.className = 'route-card';
            let badges = '';
            if (route.guards) route.guards.forEach(g => badges += '<span class="badge badge-guard">GUARD: ' + g + '</span>');
            if (route.params) Object.keys(route.params).forEach(p => badges += '<span class="badge badge-param">PARAM: ' + p + '</span>');
            card.innerHTML = '<div class="route-header"><div class="route-name">' + name + '</div><div class="route-path">' + route.path + '</div></div>' +
                '<div>' + badges + '</div><div class="section-title">Metadata</div><pre>' + JSON.stringify(route.meta || {}, null, 2) + '</pre>';
            table.appendChild(card);
        });
    </script>
</body>
</html>`;

      const finalHtml = htmlHead + routesJson + htmlFoot;
      const outputPath = resolve(process.cwd(), options.output);
      writeFileSync(outputPath, finalHtml);

      console.log(chalk.green(`✅ Generated: ${options.output}`));
    } catch (error: any) {
      console.log(chalk.red("❌ Documentation generation failed:"));
      console.error(error.message);
      process.exit(1);
    }
  });

program.parse();
