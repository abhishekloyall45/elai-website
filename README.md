# ELAI — End-to-End Satellite Crop Intelligence Platform

A dynamic, SEO/AEO-friendly marketing platform for ELAI, built with Next.js 15 and three.js. Features scroll-driven 3D visualizations, a Turso (libSQL) backed content layer, and a complete admin panel to manage every piece of site data.

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15 (App Router, JSX) + React 18 |
| 3D visuals | three.js 0.170 (4 custom scenes, reduced-motion aware) |
| Database | Turso (libSQL / SQLite-compatible) via @libsql/client |
| Auth | JWT (HS256) in httpOnly cookie, verified in Edge middleware via Web Crypto |
| SEO | Per-route metadata, JSON-LD (Organization, Article, FAQPage), dynamic sitemap, robots.txt |

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Configure the database in .env.local
#    LOCAL: leave TURSO_DATABASE_URL unset and the app uses a local file at
#    ./data/elai.db (tables are created + seeded automatically on first run).
#    TURSO (production): set TURSO_DATABASE_URL=libsql://... and TURSO_AUTH_TOKEN=...

# 3. Seed the database (idempotent — only seeds when tables are empty)
node scripts/seed.mjs

# 4. Run in development
npm run dev
```

Open http://localhost:3000.

### Admin panel

- URL: `/admin`
- Default credentials: `admin` / `elai-admin-2026` — **change immediately in production**
- Set a strong `JWT_SECRET` environment variable before deploying.

### Scripts

| Script | Purpose |
|---|---|
| `node scripts/seed.mjs` | Seed all content (settings, stats, cases, capabilities, posts, FAQs, CMS pages) |
| `node scripts/seed-posts.mjs` | Add extra news posts (idempotent) |

## Pages

- `/` — Homepage (hero 3D crop-field, impact stats, app showcase, AI platform, enterprise, news, contact)
- `/app`, `/ai-platform`, `/enterprise` — Product pages with three.js scenes
- `/news`, `/news/[slug]` — Blog (SSG)
- `/contact`, `/privacy`, `/terms`
- `/[slug]` — Dynamic CMS pages managed from the admin panel
- `/admin/*` — Admin panel: settings, stats, case studies, capabilities, posts, pages, FAQs, leads

## 3D scenes (three.js)

All scenes live in `components/three/` and share the `useThreeScene` lifecycle hook, which handles:

- `prefers-reduced-motion` (renders a single static frame)
- Pausing when scrolled off-screen (IntersectionObserver)
- Resize handling and full disposal on unmount

## Environment variables

| Variable | Default | Notes |
|---|---|---|
| `JWT_SECRET` | dev fallback | **Must be set in production** |
| `TURSO_DATABASE_URL` | `file:./data/elai.db` | Turso/libSQL connection URL (`libsql://...`). Unset → local SQLite file |
| `TURSO_AUTH_TOKEN` | — | Turso auth token (required for remote `libsql://` URLs) |
| `ADMIN_PASSWORD` | `elai-admin-2026` | Initial admin password used by the seed script |

## Deployment

The app uses Turso (libSQL, SQLite-compatible). For production on Vercel, create a free Turso database (`turso.tech`), then set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in your Vercel project's environment settings. Tables and seed content are created automatically on first request. Locally, with no Turso vars set, the app uses a local SQLite file at `./data/elai.db`.

## License

Private / all rights reserved.