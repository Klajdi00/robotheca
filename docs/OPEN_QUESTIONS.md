# Open questions

Add questions here instead of guessing. Remove them once answered.

- [ ] License of the Robotheca platform code: AGPL-3.0 or MIT?
- [ ] License of the robot.yaml spec (suggested: text CC-BY-4.0, schema Apache-2.0).
- [ ] LLM provider for the import pre-fill.
- [ ] Hosting provider and EU region for the database.
- [ ] Domain: buy robotheca.org (and .ai if possible). robotheca.com is taken.
- [ ] Final logo (the mockup logo is a placeholder).
- [ ] No seed robot has `part_links` yet, so the 3D part card shows the mesh
      files but no parts-list line. Add them to a seed (for example SO-101's
      servos), or wait for creators to add them?
- [ ] `npm run dev` answers 404 for routes whose last segment has a file
      extension (`bom.csv`, `robot.yaml`, `preview.glb`); the production
      server (`npm run build && npm run start`, used by CI) serves them.
      Recheck after the next Next.js upgrade.
