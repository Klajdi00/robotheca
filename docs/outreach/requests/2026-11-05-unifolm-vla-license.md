# Issue: a LICENSE file for UnifoLM-VLA (posted 2026-11-05)

Drafted 2026-11-05 for the owner (their answer 3 of the night of 5
November). **The owner's OK the same night, with one change ("We don't
make legal claims": "Without a LICENSE file, it isn't clear which terms
apply to the code"); posted from the owner's account (Klajdi00):**
https://github.com/unitreerobotics/unifolm-vla/issues/25, the second of
the day's 5. Read on 2026-11-05 through the GitHub API:
unitreerobotics/unifolm-vla at ff6c39a (its last commit, 2026-01-29), no
license file at the root (.gitignore, README.md, README_cn.md, assets,
deployment, experiments, prepare_data, pyproject.toml, scripts, src);
pyproject.toml line 11 `license = { text = "BSD-3-Clause" }`; no open or
closed issue mentions a license. The model card on Hugging Face
(unitreerobotics/UnifoLM-VLA-Base) puts the weights under CC BY-NC-SA 4.0.
Robotheca's page (/software/unifolm-vla-0) shows the code as "No license"
and commercial use "No", with the pyproject.toml line as a note. If they
add a LICENSE file, the entry is read again and follows it.

---

**Title:** Could you add a LICENSE file for the code?

Hi, and thank you for releasing UnifoLM-VLA!

We list open robotics projects on Robotheca (https://robotheca.org) and
show each one's licence as its own files state it. This repository has no
LICENSE file at its root, but `pyproject.toml` declares
`license = { text = "BSD-3-Clause" }`. Without a LICENSE file, it isn't
clear which terms apply to the code, so for now our page shows the code as
having no license, with your `pyproject.toml` line as a note.

If BSD-3-Clause is what you intend, would you add a LICENSE file with its
text (and your copyright line)? That would let people use and build on the
code with confidence, and our page would show it right away.

Thanks a lot, and for the work on UnifoLM.

---
