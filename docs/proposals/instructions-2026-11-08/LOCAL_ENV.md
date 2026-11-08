# The local environment (moved out of CLAUDE.md; opened when needed)

- `npm run dev`: web on 3100, the worker's health on 127.0.0.1:3199, in its
  own console window; restart it after a migration (check first that it
  runs). `npm run preview`: a production build on 3120.
- PostgreSQL in Docker (`robotheca-db`, 127.0.0.1:5433). Tests refuse a
  database whose name lacks "test". Browser tests use their own servers
  (3110, 3198), `robotheca_e2e_test` and `.next-e2e`, one worker
  (`--workers=1`); `check:all` runs them on a production build
  (`npm run test:e2e:prod`), when GitHub's minutes run out.
- A pre-commit hook refuses a commit whose type check fails
  (`.githooks/pre-commit`): `npm run hooks:install` once in a new clone or
  worktree.
- prisma/schema.prisma uses CRLF line endings.
- Never print .env values. scripts/_check-auth.ts is never committed.
- Never start, stop or remove containers unrelated to Robotheca (openbb
  comes back whenever Docker Desktop starts: say so before starting it).
- The layouts' worktree and others: Turbopack does not follow a
  worktree's node_modules junction; browser checks of a branch run from the
  main checkout, detached at the commit, with `npx prisma generate` before
  and after.
