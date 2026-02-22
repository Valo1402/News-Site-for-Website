/**
 * Post-build pre-rendering script.
 *
 * After `vite build` creates the client bundle in dist/,
 * this script uses Vite's SSR build to render each route
 * into a fully-populated HTML file.
 *
 * Usage: node prerender.js
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer, loadEnv } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables for n8n/Supabase
const env = loadEnv("production", process.cwd(), "");
const n8nWebhookUrl = env.VITE_N8N_NEWS_WEBHOOK_URL;

const staticRoutes = [
    "/",
    "/impressum",
    "/datenschutz",
    "/news",
    "/projekte",
    "/services/voice-agents",
    "/services/mail-automatisierung",
    "/services/personal-assistants",
    "/services/wissensdatenbank",
    "/services/prozessautomatisierung",
    "/services/web-entwicklung",
];

async function getDynamicRoutes() {
    if (!n8nWebhookUrl || n8nWebhookUrl.includes("your-news-data-webhook")) {
        console.log("⚠️ n8n Webhook URL missing or default. Skipping dynamic news routes.");
        return [];
    }

    try {
        const response = await fetch(n8nWebhookUrl);
        const rawData = await response.json();

        // Normalize: always work with an array
        const items = Array.isArray(rawData) ? rawData : (rawData && typeof rawData === 'object' ? [rawData] : []);

        // Unwrap n8n 'json' property if present
        const articles = items.map(item => item.json || item);

        return articles
            .filter(article => article.slug || article.Slug)
            .map(article => `/news/${article.slug || article.Slug}`);
    } catch (err) {
        console.error("⚠️ Failed to fetch dynamic routes from n8n:", err.message);
        return [];
    }
}

async function prerender() {
    const dynamicRoutes = await getDynamicRoutes();
    const routes = [...staticRoutes, ...dynamicRoutes];

    // Create a Vite dev server in SSR mode (no HTTP server needed)
    const vite = await createServer({
        server: { middlewareMode: true },
        appType: "custom",
    });

    try {
        // Read the built index.html template
        const templatePath = path.resolve(__dirname, "dist/index.html");
        const template = fs.readFileSync(templatePath, "utf-8");

        // Load the server entry module through Vite's SSR pipeline
        const { render } = await vite.ssrLoadModule("/src/entry-server.tsx");

        for (const route of routes) {
            console.log(`Pre-rendering: ${route}`);

            // Render the route to HTML string
            const appHtml = render(route);

            // Inject the rendered HTML into the template
            const html = template.replace(
                '<div id="root"></div>',
                `<div id="root">${appHtml}</div>`
            );

            // Determine output file path
            const filePath =
                route === "/"
                    ? path.resolve(__dirname, "dist/index.html")
                    : path.resolve(__dirname, `dist${route}/index.html`);

            // Ensure directory exists
            const dir = path.dirname(filePath);
            fs.mkdirSync(dir, { recursive: true });

            // Write the pre-rendered HTML
            fs.writeFileSync(filePath, html);
            console.log(`  -> ${path.relative(__dirname, filePath)}`);
        }

        console.log("\n✅ Pre-rendering complete! All routes have been rendered.");
    } finally {
        await vite.close();
    }
}

prerender().catch((err) => {
    console.error("Pre-rendering failed:", err);
    process.exit(1);
});
