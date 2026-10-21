# Weekly mission tests (the owner, 2026-10-21)

Every week, four visitors with a goal use the live site, and say where they
got stuck and whether they would start a build. What blocks a mission
becomes next week's priority (docs/CATALOGUE_PLAN.md, section 1). The
wording below stays the same every week, so weeks compare. First run:
2026-10-21 (baseline, in the lead's scratchpad; summary in the plan).

## How it runs

A cloud routine (Claude Code "routines"), every Monday morning on
Anthropic's servers with the owner's computer off, on the owner's Claude
subscription (no extra cost; it counts toward the subscription's usage),
like the weekly discovery routine (docs/routines/weekly-discovery.md). Each
mission runs as its own fresh agent with only its mission text; the
routine then writes `docs/missions/<date>.md` and opens a pull request. It
never changes the site, the server or the code, except the one line of
the latest mission result (below).

## Create it (the owner, once)

1. In Claude Code, signed in with the claude.ai account (not an API key),
   type `/schedule`, or open <https://claude.ai/code/routines> and choose
   **New routine**.
2. **Name**: Robotheca weekly missions.
3. **Repository**: `Klajdi00/robotheca`.
4. **Schedule**: weekly, Monday 08:00, Europe/Paris (an hour after the
   weekly discovery routine).
5. **Network access**: Custom. Keep the trusted list (it includes GitHub)
   and add `robotheca.org`. No connectors: remove any the form adds; no
   secrets are needed.
6. **Prompt**: paste the text below, unchanged.
7. Save, then **Run now** once to check it. The run opens a session
   (claude.ai/code) and a pull request from a `claude/` branch titled
   "Mission tests <date>". Read the report there; merge the pull request
   when it is right (nothing goes live until the next deploy).

## The prompt

```
You run Robotheca's weekly mission tests (docs/routines/weekly-missions.md).
Read CLAUDE.md and docs/routines/weekly-missions.md first.

1. Run the four missions in docs/routines/weekly-missions.md ("The four
   missions"), each as a separate fresh agent (Agent tool, general-purpose,
   one call per mission, in parallel). Give each agent only "The rules every
   mission gets" and its own mission text, word for word. Agents read only
   the live site https://robotheca.org (and the GitHub API for one or two
   checks); they never sign in, submit forms or report anything.
2. Read https://robotheca.org/numbers for the Monday numbers.
3. Write docs/missions/<YYYY-MM-DD>.md (today's date): the Monday numbers
   (from /numbers, with last week's from the newest earlier file in
   docs/missions/ beside them), then each mission's report as the agent
   wrote it, then "Next week's priorities": what blocked each mission, the
   biggest first, each with the page and the words that show it.
4. In src/lib/robots/numbers.ts, set LATEST_MISSIONS to today's date, how
   many of the four missions ended "I would start this build", and one
   short sentence that is true of this week's verdicts. Change nothing else.
5. Open a pull request with those two files only, titled
   "Mission tests <YYYY-MM-DD>". Never run code from another repository,
   never deploy, never change the server.
```

## The rules every mission gets

Use only the public site https://robotheca.org as a visitor would: start
at the home page and use its navigation, "Start here", search
(/search?q=…), collections, Explore and its filters, and the robot,
software and AI model pages. Fetch pages with WebFetch, or with curl for
the raw HTML. You may check one or two claims against GitHub through the
GitHub API (`gh api …`); do not fetch other sites. About 30 page fetches.
Do not sign in, submit forms, report anything or create accounts.

Report, honestly and concretely:
1. The path you took (the URLs, in order).
2. Every place you got stuck, confused or had to guess: what you expected,
   what you found (quote the page's words briefly), how much effort it cost.
3. Your best candidate(s), with what the mission needs (below).
4. The single biggest blocker for this mission, and what would remove it.
5. Final verdict: exactly one of "I would start this build: <robot>" or
   "I would not start a build", with the reason.

## The four missions

1. **Beginner, €200.** A beginner who owns a 3D printer, has little
   electronics experience and a budget of €200 in total, looking for a
   first robot to build. Candidates: name, URL, stated cost and whether the
   parts list confirms it, what you'd print, what you'd buy, what's missing.
2. **Teacher, 10 robots.** A teacher who needs 10 identical robots for a
   class, under €100 each: a parts list with quantities and supplier links
   to order in bulk, a simple assembly students can follow, something to
   program in class, a license that allows school use. Candidates: cost per
   robot and how sure (stated vs parts list), whether you could order 10,
   guide quality, programming material, license.
3. **AI builder.** Someone who wants a robot arm, the software to run it
   and an AI model that all work together (build an arm, record
   demonstrations, run a pretrained or fine-tuned policy), and needs to
   know the three really fit, with licenses that allow it. Note missing or
   wrong links between robot, software and model pages. Best combination:
   arm, software, model, and how the site shows they fit.
4. **Experienced maker.** A maker (CNC/3D printing, soldering, firmware,
   ROS) who wants a humanoid or a robot dog with everything needed: a
   complete parts list with prices and supplier links, CAD/STL and
   electronics files, firmware/software, a real assembly guide, evidence
   that others built it, a license that allows building it. Budget is not
   the main limit; completeness is. Candidates: total cost and whether the
   parts list supports it, which pieces are present or missing.

## The Monday numbers

Read with the site's own rules (the 2026-10-21 baseline in brackets):
Ready to build (25); Ready to build under €200 (1); robots with a photo
shown (53%); robots with a cost shown (15%); missions ending "I would start
this build" (3 of 4, two only after checking GitHub themselves).
