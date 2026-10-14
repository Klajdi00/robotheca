---
name: check-licenses
description: Check a repository's licenses the way Robotheca reads them (hardware, software, documentation, AI model weights, assets, closed parts) at a pinned commit, and say what Robotheca may show (photos, 3D preview, guide, kits). Use before importing a robot or a software entry, when a license looks doubtful, or when the owner asks about a project's license.
argument-hint: <owner/repo or GitHub URL> [ref]
---

# Check a repository's licenses

Facts only, read from the files at one commit. Never GitHub's license badge,
a `package.json` field or a README sentence on its own.

## 1. Is the source allowed?
- GitHub: yes, through the API (the command below uses `GITHUB_TOKEN`).
- Gitee: an editor reads the public home page by hand and writes "checked by
  hand on <date>"; no API, raw, tree or clone.
- AtomGit: no fetching at all (official announcements and GitHub mirrors only).
- OSHWHub: never. Printables, Thingiverse, Hackaday.io, ProtoPedia: only with
  the owner's and the site's permission.

## 2. Read the license files
Run `npm run licenses:check -- $ARGUMENTS` (`--json` for a script). It pins the
commit, reads up to 6 license files (depth ≤ 4) with the import's own reader
(`src/lib/import/licenses.ts`: exact license phrases or an
`SPDX-License-Identifier` line), assigns them to the hardware and the software
by the owner's rule (the root license is the robot's; a sub-folder's license
is a note for that folder, except `hardware/` or `firmware/`-style folders at
the top), lists problems, gives commercial use by ARCHITECTURE §6, and prints
the README's lines about licenses for comparison.

## 3. Decide what the command cannot
- **"not recognised"**: read the text (`gh api repos/<o>/<r>/contents/<path>?ref=<sha>`,
  base64) and compare it with the SPDX list. A custom license goes through
  the import's custom-license reading (`src/lib/import/custom-license.ts`).
- **More than 6 license files**: read the rest the same way.
- **README and license file disagree** (Crazyflie: README LGPL-3.0, LICENSE.txt
  GPL-3.0): report both and the label "Conflicting license statements"; never
  pick one.
- **A license only in the README** (no file): the license is NONE; note what
  the README says.
- **Documentation**: robot.yaml `license.documentation`, or the hardware and
  software licenses when absent. A guide without any license is not shown or
  translated: facts only and a link.
- **AI model weights**: from the model card (Hugging Face), entered by hand
  with its link and the date read. Non-commercial weights get their own label.
- **Assets** (meshes, textures, datasets) under another license, and **closed
  parts** (a board that is only sold, a closed runtime such as Isaac Sim's
  NVIDIA components): name each one.

## 4. What it means on Robotheca
| Result | Photos | 3D preview | Guide | Kits, order links |
|---|---|---|---|---|
| Commercial use YES | re-encoded and shown | stored when modification and redistribution are allowed | shown and translated if licensed | allowed (no affiliate codes) |
| NO (non-commercial) | placeholder + link to GitHub | not stored | shown if licensed | never "buy a kit" |
| UNKNOWN or NONE | placeholder + link | not stored | facts only if unlicensed | never |

Copyleft (GPL, AGPL, CERN-OHL-S) stays YES, with "Modified source must be
published" (AGPL: also when it runs as a service). A robot without a license
is never "Ready to build": it shows "Well documented, no license", and it is
imported only when notable. Code, weights and assets combine with AND: any NO
makes NO; a closed core makes UNKNOWN with the part named.

## 5. Report
One line per repository: repository @ short commit | hardware | software |
documentation | weights, assets, closed parts | commercial use | problems and
conflicts | what Robotheca may show | where each license was read (file paths,
date). Say plainly what could not be checked.
