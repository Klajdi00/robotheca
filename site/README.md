# robotheca.org while the site is being built

Static pages, put online so the Gitee and OSHWHub letters
(`docs/outreach/`) can point to a real address and Google sign-in can be
published:

- `index.html`: "coming soon", what the app will do, the contact address;
- `bot/index.html`: what RobothecaBot will read and how often (English and
  Chinese), matching the promises in the letters;
- `privacy/index.html`: the privacy page, for these pages and for the app
  once it opens (Google's review reads it). Keep it in step with
  `src/app/privacy/page.tsx`;
- `legal/index.html`: the legal notice (publisher, host), English and
  French;
- `robots/*.webp`: the photos of the three example robots on the home
  page, re-encoded small (their licenses allow commercial use, 2026-10-11);
- `.well-known/security.txt`: the security contact (RFC 9116), the same
  file as the app's `public/.well-known/security.txt`; renew its Expires
  date before it passes (a unit test starts failing a month before);
- `404.html`, `style.css` (the app's colours, light and dark; no fonts,
  scripts or cookies), `CNAME` (the domain, for GitHub Pages) and the empty
  `.nojekyll` (GitHub Pages serves the files as they are).

Served by GitHub Pages from the public repository `Klajdi00/robotheca-site`
(deploy/README.md), which gets this folder without this README. GitHub
Pages cannot set headers, so each page carries its content security policy
in a `<meta>` tag: a new page copies the `<head>` of an existing one.

No build step: publish the folder as it is. Replaced by the real site at
launch (Phase 12).
