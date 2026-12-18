# Yaxin Luo · Personal website

Source of [yaxin9luo.github.io](https://yaxin9luo.github.io/), a bilingual (English / 中文) research homepage.

- **Home**: the Editable Canvas landing, a one-screen design-tool canvas with the research map, the CV Tour guide and the portfolio panels (About, Research, Publications, Projects, Experience, Contact).
- **3D Academy**: an optional Three.js world that loads only when a visitor asks for it, plus its world map.
- **Yuanmingyuan**: a separate museum page (`/yuanmingyuan.html`).
- **Blog**: `/blog/` (中文 `/blog/zh/`), one static page per post version (`/blog/<slug>/`, `/blog/<slug>/zh/`), Atom feeds at `/blog/feed.xml` and `/blog/feed.zh.xml` (`/feed.xml` is the English one).

Everything is a static Vite app in `world/`. `scripts/build-site.mjs` assembles the published site in `dist/`, and GitHub Actions deploys it to GitHub Pages (`.github/workflows/world-site.yml`).

## Run and test

Use Node.js 22.12 or newer.

```sh
npm --prefix world ci
npm --prefix world run dev            # http://127.0.0.1:5173/
npm --prefix world run test:home      # landing checks and interactions in installed Chrome
npm --prefix world test               # all checks, including the optional 3D scenes
npm --prefix world run test:release   # the subset CI runs
npm run build:site                    # full site in dist/
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

The homepage check also writes a local, self-contained preview to `local/board-moments.html`. Open it in Chrome for the layered canvas. To run the same interactions against an existing Vite build, run `node world/scripts/check-board-moments.mjs --built`. Both checks stay on the homepage and leave the optional worlds unloaded.

Panel brush marks are pre-rendered at 2× and loaded as lossless WebP. After editing their recipes, regenerate them from the repository root with `node world/scripts/bake-board-sheets.mjs`. The signature and visitors’ brush strokes are drawn at runtime.

Drag the blue brush across the homepage, or pick it up and draw anywhere on the page. Releasing it paints a flower at that spot. Long strokes become the main stem. A tap or short stroke draws its own curving stem, with leaves and three buds. The arrow keys move the brush, Enter finishes the stroke and Escape cancels it or clears the finished marks. Marks live only on the current page.

The feather wakes a school of fish between the text and research map. Move the pointer to stir the live page, then activate the fish to reveal the sea. Pull the waterline inwards, use the return button or press Escape to close it. The feather then leads to the brush. Both controls accept touch and keyboard input.

## Where things live

| Path | What it is |
| --- | --- |
| `world/src/content.js` | Bilingual facts: profile, publications, experience, links. Shared by every page. |
| `world/src/landing/` | The Editable Canvas landing, its research map, the top bar capsules and the panel skin. |
| `world/src/board-moments/` | The feather, fish, sea and interactive brush. The Vite plugin connects the lighting, paint and swallow studies to the existing board. |
| `world/src/blog/` | The blog: Markdown posts (`posts/<slug>.<en\|zh>.md`, front matter in `posts.js`, vocabulary in `taxonomy.js`), build-time rendering (`markdown.js`, `render.js`, `build/`) run by `world/blog-pages-plugin.js`, and the small client script `blog.js`. Drafts render only on the dev server. |
| `scripts/fonts/` | Font sources for the blog (`sources.mjs` downloads Noto Sans/Serif SC for the per-page Chinese subsets into `world/.cache/`) and the committed Source Serif 4 body faces (`build-latin.mjs`). |
| `files/`, `images/`, `Yaxin.JPG` | Public academic files (CV PDFs, editable resumes, paper figures, portrait), served at the same URLs. |
| `_data/portfolio.json` | Generated from `content.js` by `scripts/sync-portfolio-data.mjs`. The GitHub profile README reads it from this path, so keep it here. |
| `_data/open-source.json` | Dated GitHub star snapshot used by `content.js`. |
| `world/public/og/` | Share preview cards. Regenerate them with `npm run og` (see `scripts/og/`). |
| `world/public/blog/**/*.poster*.webp` | Posters (light and dark) of the live figures the blog index previews. Regenerate them with `npm run posters` after changing one. |
| `scripts/site/` | Redirects for the removed Academic Pages site, the 404 page and the sitemap. |
| `docs/` | Production notes and evidence for the 3D world. |

## Old URLs

The site used to include an Academic Pages (Jekyll) version under `/traditional/`. It has been removed, with the theme's sample pages and files. Its pages that have a real equivalent (listed in `scripts/site/legacy-redirects.json`) redirect to it: `/publications/` to the Publications panel, `/publication/<paper>` to that paper, `/cv/` to the CV PDF, `/zh/` to the Chinese homepage, and the old blog pages to `/blog/`. Any other `/traditional/…` link is forwarded by `404.html`; the theme's sample pages get the 404 page.

Third-party assets keep their own licenses, listed in `world/public/THIRD-PARTY-NOTICES.txt` and `docs/world-asset-sources.md`.
