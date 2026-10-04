# Open questions

Add questions here instead of guessing. Remove them once answered.

- [ ] License of the Robotheca platform code: AGPL-3.0 or MIT?
- [ ] License of the robot.yaml spec (suggested: text CC-BY-4.0, schema Apache-2.0).
- [ ] LLM provider for the import pre-fill.
- [ ] Hosting provider and EU region for the database.
- [ ] Domain: buy robotheca.org (and .ai if possible). robotheca.com is taken.
- [ ] Final logo (the mockup logo is a placeholder).
- [ ] Main menu. The mockups disagree (home: Explore, Robots, Components,
      AI Models, Community, Docs; import: Explore robots, Build guides, Import
      from GitHub, Dashboard). Components, AI models and Community are not in
      the MVP. Phase 0 uses only MVP pages: Explore, Import from GitHub, Docs
      (`src/lib/site.ts`). Confirm or change.
- [ ] Auth.js v5 is still a beta (`next-auth@5.0.0-beta`, 2026-10-04); the
      stable `next-auth@4` predates the App Router. Decide in Phase 5: use the
      v5 beta (what the Next.js docs show) or another library.
