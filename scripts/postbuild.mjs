import { copyFile, mkdir } from "node:fs/promises";

const routes = ["apps", "minecraft"];
const source = "dist/index.html";

for (const route of routes) {
  await mkdir(`dist/${route}`, { recursive: true });
  await copyFile(source, `dist/${route}/index.html`);
}

// GitHub Pages serves 404.html for unknown paths; the app redirects unknown
// routes back to the index page.
await copyFile(source, "dist/404.html");

console.log(`[postbuild] wrote ${routes.map((r) => `/${r}`).join(", ")} and 404.html`);
