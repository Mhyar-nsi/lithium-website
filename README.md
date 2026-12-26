# Lithium website

The official product website for [Lithium](https://github.com/Mhyar-nsi/lithium).

This is an independent repository. The main Lithium repository references it as
a Git Submodule at `website/`. Production deployment happens from the main
repository's `deploy-pages.yml` workflow, which builds the pinned Submodule
commit and publishes it to <https://mhyar-nsi.github.io/lithium/>.

## Development

Requirements: Node.js 22 or newer.

```bash
npm ci
npm run dev      # local development server
npm run check    # Astro and TypeScript checks
npm run build    # static output in dist/
npm run preview  # serve the production build locally
npm test         # verify dist/: pages exist, links resolve, base path is /lithium
```

## Structure

- `src/pages/` — home, features, screenshots, architecture, changelog, 404 and docs pages.
- `src/pages/docs/[...slug].astro` — renders documentation topics from `src/data/docs.ts`.
- `src/pages/docs/quickstart.mdx` — example MDX content page.
- `src/layouts/` — base layout (navigation, theme, copy buttons, SEO) and docs layout.
- `src/styles/global.css` — graphite and silver design system.
- `public/assets/screenshots/` — sanitized dashboard screenshots used on the landing page and screenshots gallery (demo data only).
- `scripts/verify-dist.mjs` — build output checks.

## Content

Documentation content lives in `src/data/docs.ts` and is kept in line with the
canonical documentation in the main repository (`README.md`, `docs/`) and the
actual behavior of the source. Do not describe features that are not implemented.

## Deployment

Push a commit to `main` in this repository, then update the Submodule pointer in
the main Lithium repository:

```bash
cd lithium
git submodule update --remote website
git add website
git commit -m "chore: update website"
git push
```

The main repository workflow builds `website/` from the pinned commit and
publishes it. This workflow only validates; it never deploys.

## License

MIT, the same license as Lithium. See `LICENSE`.
