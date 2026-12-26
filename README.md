# Interactive Pages

Reusable GitHub Pages hub for standalone interactive calculators and web tools.

## Live Pages
- Hub: https://gagglesimon.github.io/pages/
- Canadian Game Funding Planner: https://gagglesimon.github.io/pages/gn-funding-planner/

## Adding a New Page
1. For a Vite/React app: add a folder under `apps/<slug>/` with `base: "./"` and `outDir: "../../_site/<slug>"`.
2. For a plain HTML/JS page: add a folder under `static-pages/<slug>/`.
3. Add an entry to `hub/pages.json` and push to `main`. GitHub Actions builds and deploys automatically.
