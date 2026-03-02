#!/usr/bin/env node

import { Command } from "commander";
import { SchemaValidator, JSONExporter, defineRoutes } from "@sirou/core";
import { writeFileSync, readFileSync, existsSync } from "fs";
import { resolve } from "path";
import chalk from "chalk";

const program = new Command();

program
  .name("sirou")
  .description("Universal route management CLI")
  .version("1.0.0");

// Init command
program
  .command("init")
  .description("Initialize Sirou in your project")
  .action(async () => {
    const template = `import { defineRoutes } from '@sirou/core';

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
    console.log(chalk.dim("  2. Run 'sirou validate' to check your schema"));
    console.log(chalk.dim("  3. Run 'sirou export' to generate routes.json"));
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
        console.log(chalk.dim("Run 'sirou init' to create a routes file"));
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
        console.log(chalk.dim("Run 'sirou init' to create a routes file"));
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
  .description("Generate a professional Documentation Portal")
  .option("-o, --output <file>", "Output HTML file", "docs.html")
  .action(async (options) => {
    try {
      console.log(chalk.blue("🎨 Generating Sirou Documentation Portal..."));

      const docsDir = resolve(process.cwd(), "docs");
      if (!existsSync(docsDir)) {
        console.log(
          chalk.red("❌ 'docs' directory not found. Please create it first."),
        );
        process.exit(1);
      }

      // Hardcoded order for the sidebar
      const fileOrder = [
        "intro.md",
        "getting-started/installation.md",
        "getting-started/quick-start.md",
        "core/concepts.md",
        "core/route-definition.md",
        "core/guards.md",
        "core/loaders.md",
        "core/wildcards.md",
        "adapters/react.md",
        "adapters/nextjs.md",
        "adapters/svelte.md",
        "adapters/react-native.md",
        "adapters/flutter.md",
        "cli/reference.md",
        "advanced/patterns.md",
        "advanced/typescript.md",
        "advanced/migration.md",
        "advanced/roadmap.md",
      ];

      const sections: Record<string, any[]> = {};

      fileOrder.forEach((relPath: string) => {
        const fullPath = resolve(docsDir, relPath);
        if (existsSync(fullPath)) {
          const content = readFileSync(fullPath, "utf-8");
          const title = content.split("\n")[0].replace("# ", "").trim();
          const category = relPath.includes("/")
            ? relPath.split("/")[0]
            : "General";

          if (!sections[category]) sections[category] = [];
          sections[category].push({
            id: relPath.replace(/\//g, "-").replace(".md", ""),
            title,
            content: content.replace(/^# .*\n/, ""), // Remove the H1
          });
        }
      });

      const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sirou | Professional Route Management</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css">
    <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-typescript.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-tsx.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-bash.min.js"></script>
    <style>
        :root {
            --bg: #0b0e14;
            --sidebar-bg: #0f1219;
            --card-bg: #161a23;
            --accent: #6366f1;
            --accent-glow: rgba(99, 102, 241, 0.4);
            --text: #e2e8f0;
            --text-muted: #94a3b8;
            --border: rgba(255, 255, 255, 0.08);
            --font-main: 'Inter', system-ui, -apple-system, sans-serif;
            --font-mono: 'JetBrains Mono', monospace;
        }

        * { box-sizing: border-box; }
        body {
            margin: 0;
            font-family: var(--font-main);
            background: var(--bg);
            color: var(--text);
            display: flex;
            height: 100vh;
            overflow: hidden;
        }

        /* Sidebar */
        .sidebar {
            width: 280px;
            background: var(--sidebar-bg);
            border-right: 1px solid var(--border);
            display: flex;
            flex-direction: column;
            overflow-y: auto;
            flex-shrink: 0;
            padding: 24px;
        }

        .logo {
            font-weight: 800;
            font-size: 20px;
            letter-spacing: -0.05em;
            margin-bottom: 40px;
            display: flex;
            align-items: center;
            gap: 8px;
            color: #fff;
        }

        .logo span { color: var(--accent); }

        .nav-group { margin-bottom: 32px; }
        .nav-group-title {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            color: var(--text-muted);
            letter-spacing: 0.1em;
            margin-bottom: 12px;
            padding-left: 8px;
        }

        .nav-item {
            display: block;
            padding: 8px 12px;
            border-radius: 8px;
            color: var(--text-muted);
            text-decoration: none;
            font-size: 14px;
            font-weight: 500;
            transition: all 0.2s;
            margin-bottom: 2px;
            cursor: pointer;
        }

        .nav-item:hover {
            background: rgba(255,255,255,0.03);
            color: #fff;
        }

        .nav-item.active {
            background: rgba(99, 102, 241, 0.1);
            color: var(--accent);
            font-weight: 600;
        }

        /* Main Content */
        .content {
            flex: 1;
            padding: 60px 80px;
            overflow-y: auto;
            scroll-behavior: smooth;
        }

        .content-inner {
            max-width: 800px;
            margin: 0 auto;
        }

        h1, h2, h3 { color: #fff; letter-spacing: -0.02em; }
        h1 { font-size: 36px; margin-bottom: 24px; }
        h2 { font-size: 24px; margin-top: 48px; border-bottom: 1px solid var(--border); padding-bottom: 12px; }
        p, li { line-height: 1.7; color: var(--text-muted); font-size: 16px; }
        code { font-family: var(--font-mono); font-size: 0.9em; background: rgba(255,255,255,0.05); padding: 2px 4px; border-radius: 4px; }
        
        pre {
            background: var(--card-bg) !important;
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 20px !important;
            margin: 24px 0 !important;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin: 24px 0;
            font-size: 14px;
        }

        th { text-align: left; padding: 12px; border-bottom: 2px solid var(--border); color: #fff; }
        td { padding: 12px; border-bottom: 1px solid var(--border); }

        /* Tabs Mockup Style */
        .tab-container {
            border: 1px solid var(--border);
            border-radius: 12px;
            overflow: hidden;
            background: var(--card-bg);
            margin: 24px 0;
        }

        .tab-header {
            display: flex;
            background: rgba(0,0,0,0.2);
            border-bottom: 1px solid var(--border);
            padding: 0 12px;
        }

        .tab-btn {
            padding: 12px 16px;
            font-size: 13px;
            color: var(--text-muted);
            cursor: pointer;
            border: none;
            background: none;
            border-bottom: 2px solid transparent;
            font-weight: 600;
        }

        .tab-btn.active {
            color: var(--accent);
            border-bottom-color: var(--accent);
        }

        .tab-content { display: none; padding: 20px; }
        .tab-content.active { display: block; }
        .tab-content pre { margin: 0 !important; border: none; padding: 0 !important; }

        /* Search Bar */
        .search-box {
            background: rgba(0,0,0,0.3);
            border: 1px solid var(--border);
            border-radius: 8px;
            padding: 8px 12px;
            margin-bottom: 32px;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .search-box input {
            background: none;
            border: none;
            color: #fff;
            width: 100%;
            outline: none;
            font-size: 13px;
        }

        @media (max-width: 900px) {
            .sidebar { display: none; }
            .content { padding: 40px 24px; }
        }
    </style>
</head>
<body>
    <aside class="sidebar">
        <div class="logo">SIROU <span>DOCS</span></div>
        <div class="search-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="color:var(--text-muted)"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" placeholder="Search documentation...">
        </div>
        ${Object.keys(sections)
          .map(
            (cat) => `
            <div class="nav-group">
                <div class="nav-group-title">${cat}</div>
                ${sections[cat]
                  .map(
                    (file) => `
                    <a class="nav-item" data-id="${file.id}">${file.title}</a>
                `,
                  )
                  .join("")}
            </div>
        `,
          )
          .join("")}
    </aside>

    <main class="content">
        <div class="content-inner" id="doc-content">
            <!-- Content will be injected here -->
        </div>
    </main>

    <script>
        const sections = ${JSON.stringify(sections)};
        const contentEl = document.getElementById('doc-content');
        const navItems = document.querySelectorAll('.nav-item');

        function renderPage(id) {
            let found = null;
            Object.values(sections).forEach(group => {
                const sect = group.find(s => s.id === id);
                if (sect) found = sect;
            });

            if (!found) return;

            // Update UI
            navItems.forEach(i => i.classList.remove('active'));
            document.querySelector(\`[data-id="\${id}"]\`).classList.add('active');

            // Set Title
            document.title = \`Sirou | \${found.title}\`;

            // Custom Tab Parsing
            let rendered = marked.parse(found.content);
            
            // Post-process tabs (very simple regex based replacement for the demo)
            // Expecting syntax: :::tabs \\n @tab Title \\n CODE \\n :::
            rendered = rendered.replace(/:::tabs([\\s\\S]*?):::/g, (match, content) => {
                const tabs = [];
                const parts = content.split('@tab').filter(Boolean);
                parts.forEach(p => {
                    const lines = p.trim().split('\\n');
                    const title = lines[0].trim();
                    const body = lines.slice(1).join('\\n');
                    tabs.push({ title, body: marked.parse(body) });
                });

                return \`
                    <div class="tab-container">
                        <div class="tab-header">
                            \${tabs.map((t, i) => \`<button class="tab-btn \${i===0?'active':''}" onclick="switchTab(event, \${i})">\${t.title}</button>\`).join('')}
                        </div>
                        \${tabs.map((t, i) => \`<div class="tab-content \${i===0?'active':''}">\${t.body}</div>\`).join('')}
                    </div>
                \`;
            });

            contentEl.innerHTML = \`<h1>\${found.title}</h1>\` + rendered;
            Prism.highlightAllUnder(contentEl);
            window.scrollTo(0, 0);
            window.location.hash = id;
        }

        function switchTab(e, index) {
            const container = e.target.closest('.tab-container');
            const buttons = container.querySelectorAll('.tab-btn');
            const contents = container.querySelectorAll('.tab-content');

            buttons.forEach((b, i) => i === index ? b.classList.add('active') : b.classList.remove('active'));
            contents.forEach((c, i) => i === index ? c.classList.add('active') : c.classList.remove('active'));
        }

        navItems.forEach(item => {
            item.addEventListener('click', () => renderPage(item.dataset.id));
        });

        // Initialize from Hash or first page
        const startId = window.location.hash.slice(1) || sections['General'][0].id;
        renderPage(startId);
    </script>
</body>
</html>`;

      const outputPath = resolve(process.cwd(), options.output);
      writeFileSync(outputPath, html);

      console.log(chalk.green(`✅ Documentation Engine Ready!`));
      console.log(chalk.dim(`Portal generated at: \${options.output}`));
    } catch (error: any) {
      console.log(chalk.red("❌ Engine failed:"));
      console.error(error.message);
      process.exit(1);
    }
  });

program.parse();
