# Auth Boilerplate — Architecture Explorer

An interactive, animated walkthrough of a real Express + TypeScript +
Drizzle + Postgres auth backend: the request pipeline, a breach-checked
password policy, a timing-attack-safe login, two login rate limiters,
access/refresh tokens with rotation and reuse detection, and the
trade-offs behind each of those decisions.

**Live demo:** [[link](https://auth-architecture-explorer.vercel.app/)]
**Companion article:** [[link](https://dev.to/banujafar/building-an-auth-backend-jwt-refresh-tokens-rate-limiting-and-timing-attacks-explained-3mom)] (written for the first version; the Postgres rate limiter and "no rotation" parts are out of date, this page is current)

![Hero screenshot](./public/hero.png)

---

## What this is

Nine sections, in the order a user meets them, each one a small
interactive piece of a backend's architecture, laid out like blueprint sheets:

1. **The request pipeline**: 8 middleware layers, animated in order
2. **The password check**: length rules plus a breach check that uses k-anonymity, so the password never leaves the server
3. **The timing-attack defense**: why a "quick exit" on login leaks who has an account, and the dummy-hash fix
4. **Login throttling**: a strict `email|IP` counter and a loose per-email counter; try a botnet and a lockout attempt
5. **Two tokens, two jobs**: access (JWT, in memory) vs. refresh (opaque, DB-backed, httpOnly cookie)
6. **Rotation + reuse detection**: steal a refresh token and watch the server catch it, plus the atomic update that stops two parallel uses
7. **Lesson: the limiter I built, then deleted**: a naive Postgres counter loses requests under concurrency, `INSERT ... ON CONFLICT` doesn't, and why the whole thing was later replaced
8. **The schema at a glance**: the three tables and how they relate
9. **What I'd do differently at scale**: six honest, named limitations, not swept under the rug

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
    ├── Sheet/                  # shared wrapper every section is built on (+ demo.css for the interactive demos)
    ├── Hero/
    ├── MiddlewarePipeline/      # section 1
    ├── PasswordPolicy/          # section 2
    ├── TimingAttack/            # section 3
    ├── LoginThrottling/         # section 4
    ├── TokenComparison/         # section 5
    ├── RefreshRotation/         # section 6
    ├── RaceCondition/           # section 7
    ├── SchemaOverview/          # section 8
    ├── AtScale/                 # section 9
    └── Footer/
```

## A note on the content

The backend this project describes is real, but this repo doesn't
include it — table names, field names, and the SQL shown are
generalized/anonymized so this stands on its own as a teaching piece
rather than exposing a specific production system.