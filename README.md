# Robotheca

The open-source robot library: discover open-source physical robots, inspect them
in 3D, see every part with its price, follow the build guide, and publish your own
robot by importing it from GitHub.

- Product brief: `docs/BRIEF.md`
- Plan: `docs/PLAN.md`
- The robot.yaml standard: `spec/`

Status: early development.

## Local development

Needs Node 24 and Docker.

```bash
cp .env.example .env
npm install          # also runs `prisma generate`
npm run db:up        # Postgres 17 on localhost:5433 (container robotheca-db)
npm run dev          # http://localhost:3100, and the worker
```

`npm run dev` starts the website and the worker together. The worker reads
and publishes imports: repository files are parsed and converted there, in
child processes with time and memory limits, never in the web server
(docs/SECURITY.md §1.3).

Sign-in and the GitHub import need the values listed in `.env.example`: a
GitHub OAuth App (callback `http://localhost:3100/api/auth/callback/github`),
`BETTER_AUTH_SECRET`, a read-only `GITHUB_TOKEN`, and a Mistral key for the
README pre-fill (without one, the robot card is filled in by hand).
Browser tests never use them: they run in test mode (`ROBOTHECA_TEST_MODE=1`,
set by `playwright.config.ts`), with fake repositories in
`tests/fixtures/github` and a fake LLM answer in `tests/fixtures/llm`.
`npm run test:e2e` can run beside `npm run dev`: Playwright starts its own
website (port 3110) and worker (3198) in test mode, on the
`robotheca_e2e_test` database, which `scripts/e2e-db.ts` creates, migrates
and seeds once. Tests never touch the development database: the database
tests, the browser tests and test mode itself refuse any database whose
name does not contain "test" (`src/lib/test-database.ts`).

| Command | What it does |
|---|---|
| `npm run dev:web` | The website alone (imports then wait until a worker runs) |
| `npm run worker` | The worker alone (`WORKER_CONCURRENCY` jobs at a time, default 2; health check on `http://127.0.0.1:3199/health`) |
| `npm run preview` | Build the site for production and serve it on `http://localhost:3120`, beside `npm run dev`: the speed visitors get (dev mode compiles and checks every page, so it is much slower). No worker: imports wait |
| `npm run dev:clean` | Delete the dev compiler cache (`.next/dev`), then start the dev server. Use it if pages or files that exist answer 404 in dev |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types + TypeScript |
| `npm run format` / `format:check` | Prettier |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright, desktop and 390px phone), on the `robotheca_e2e_test` database |
| `npm run db:down` | Stop the database container (data is kept) |
| `npm run db:migrate` | Create/apply a migration and regenerate the Prisma client |
| `npm run auth:schema` | Regenerate the Better Auth tables after changing `src/lib/auth.ts` |
| `npm run seed -- --dry-run` | Check the seed robots against GitHub and print the table |
| `npm run seed` | Load the seed robots into the database |
| `npm run test:db` | Database tests (uses the `robotheca_test` database) |
| `npm run robot:validate <file>` | Check a robot.yaml file and classify its licenses |
| `npm run spdx:update -- vX.Y.Z` | Refresh the pinned SPDX license list |
| `npm run data:check` | Fails if the database holds robots from local tests (published with a stand-in owner or admin, e.g. `IMPORT_ANY_OWNER=1`). Run it against production before the first deploy and after any restore; in development it fails on purpose when such robots exist |
| `npm run preview:opt-out -- <slug> [--undo]` | A creator asked us not to store a 3D preview: delete it (the viewer then uses the original files on GitHub). `--undo` allows it again at the next seed |

Ports 3100 and 5433 are used instead of the defaults so the app does not clash
with other local projects.
