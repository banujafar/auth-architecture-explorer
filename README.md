# Auth Boilerplate — Architecture Explorer

An interactive, animated walkthrough of a real Express + TypeScript +
Drizzle + Postgres auth backend — the request pipeline, access/refresh
tokens, an atomic rate limiter, a timing-attack-safe login route, and
the trade-offs behind each of those decisions.

**Live demo:** [[link](https://auth-architecture-explorer.vercel.app/)]
**Companion article:** [[link](https://dev.to/banujafar/building-an-auth-backend-jwt-refresh-tokens-rate-limiting-and-timing-attacks-explained-3mom)]

![Hero screenshot](./public/hero.png)

---

## What this is

Six sections, each one a small interactive piece of a backend's
architecture, laid out like blueprint sheets:

1. **The request pipeline** — 8 middleware layers, animated in order
2. **Two tokens, two jobs** — access (JWT, in-memory) vs. refresh (opaque, DB-backed)
3. **The atomic upsert** — a naive rate limiter loses requests under concurrency; a single `INSERT ... ON CONFLICT` doesn't
4. **The timing-attack defense** — why a "quick exit" on login leaks who has an account, and the dummy-hash fix
5. **The schema at a glance** — the four tables and how they relate
6. **What I'd do differently at scale** — three honest, named limitations, not swept under the rug

Every interaction is a client-side simulation. There's no backend
behind this repo — it's a teaching artifact for a backend that exists
elsewhere, not a working API.

## What this isn't

- Not a working auth server — there's no `/auth/login` you can actually
  hit here, only its behavior, animated.
- Not a component library — the components are built for this specific
  content, not designed for reuse elsewhere as-is.

## Why it exists

Explaining *why* an atomic upsert matters is one thing in text.
Watching two requests race against a naive counter, seeing the
increment silently disappear, then watching the same race resolve
correctly against the atomic version — that's a different kind of
understanding. This project exists to make a few specific backend
failure modes visible instead of just describing them.

## Tech stack

- React + TypeScript + Vite
- Plain CSS (no UI framework)
- No backend, no database — everything here is client-side

## Getting started

```bash
git clone https://github.com/banujafar/auth-architecture-explorer.git
cd auth-architecture-explorer
npm install
npm run dev
```

Open `http://localhost:5173`.

To build:

```bash
npm run build
```

## Project structure

```
src/
├── App.tsx
├── tokens.css                  # design tokens — colors, fonts, grid-paper texture
└── components/
    ├── Sheet/                  # shared wrapper every section is built on
    ├── Hero/
    ├── MiddlewarePipeline/      # section 1
    ├── TokenComparison/         # section 2
    ├── RaceCondition/           # section 3
    ├── TimingAttack/            # section 4
    ├── SchemaOverview/          # section 5
    ├── AtScale/                 # section 6
    └── Footer/
```

## A note on the content

The backend this project describes is real, but this repo doesn't
include it — table names, field names, and the SQL shown are
generalized/anonymized so this stands on its own as a teaching piece
rather than exposing a specific production system.