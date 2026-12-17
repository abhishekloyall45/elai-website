# ELAI — End-to-End Satellite Crop Intelligence Platform

A dynamic, SEO/AEO-friendly marketing platform for ELAI, built with Next.js 15 and three.js. Features scroll-driven 3D visualizations, a SQLite-backed content layer, and a complete admin panel to manage every piece of site data.

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15 (App Router, JSX) + React 18 |
| 3D visuals | three.js 0.170 (4 custom scenes, reduced-motion aware) |
| Database | SQLite via better-sqlite3 |
| Auth | JWT (HS256) in httpOnly cookie, verified in Edge middleware via Web Crypto |
| SEO | Per-route metadata, JSON-LD (Organization, Article, FAQPage), dynamic sitemap, robots.txt |

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Seed the database (idempotent — only seeds when tables are empty)
node scripts/seed.mjs

# 3. Run in development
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

## Deployment

The app uses SQLite, which requires a persistent filesystem — deploy to a platform with a writable disk (e.g., a VPS, Fly.io volume, or Railway) rather than serverless-only hosting, or swap `lib/db.mjs` for a hosted database.

## License

Private / all rights reserved.
<!-- deploy test 2026-12-17T17:33:04.3924579+05:30 -->
