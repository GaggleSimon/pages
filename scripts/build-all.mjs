import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const outDir = path.join(root, "_site");

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

// Copy hub files to root of _site
for (const entry of fs.readdirSync(path.join(root, "hub"))) {
  fs.cpSync(path.join(root, "hub", entry), path.join(outDir, entry), { recursive: true });
}

// Copy any static one-off pages if present
const staticDir = path.join(root, "static-pages");
if (fs.existsSync(staticDir)) {
  for (const entry of fs.readdirSync(staticDir)) {
    const src = path.join(staticDir, entry);
    if (fs.statSync(src).isDirectory()) {
      fs.cpSync(src, path.join(outDir, entry), { recursive: true });
    }
  }
}

// Build each Vite app under apps/
const appsDir = path.join(root, "apps");
for (const entry of fs.readdirSync(appsDir)) {
  const appPath = path.join(appsDir, entry);
  if (fs.statSync(appPath).isDirectory() && fs.existsSync(path.join(appPath, "package.json"))) {
    console.log("Building app:", entry);
    execSync("npm run build", { cwd: appPath, stdio: "inherit" });
  }
}

// Create .nojekyll so GitHub Pages serves everything cleanly
fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
console.log("Built _site successfully.");
