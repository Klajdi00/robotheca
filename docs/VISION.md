# What Robotheca is for

In the owner's words (2026-11-08):

> **Robotheca is the place between finding an open-source robot and
> knowing you can build it: every page checked recently, corrected by the
> community, and enough facts to judge a build before starting.**

Every feature is weighed against that sentence. It has three parts:

1. **Every page checked recently.** A robot page is only as good as the
   last time Robotheca compared it with the creator's repository. A page
   says when its facts were read, and is read again when the repository
   changes.
2. **Corrected by the community.** The people who build a robot see what
   the page gets wrong. They can say so in a few clicks, a person reads
   each one, and what is accepted is corrected and credited.
3. **Enough facts to judge a build before starting.** Cost, parts and
   whether they can still be bought, tools, level, time and licence, at
   the top of the page; "Unknown" where Robotheca does not know, never a
   guess (CLAUDE.md: no fake numbers).

## Three numbers, each month

Real figures only, with their month. What Robotheca cannot count yet is
written "not counted yet", never 0. They come from
`npm run vision:numbers -- YYYY-MM` (src/lib/vision/numbers.ts, read
only); on the live database it runs only with the owner's go.

| Number | What counts | Today (2026-11-08) |
|---|---|---|
| Robot pages checked in the last 30 days | Pages Robotheca compared with their repository's newest commit, in the 30 days before the month's end | **Not counted yet**: no job compares a page with its repository's newest commit yet. The weekly update (track B, the worker's schedule) will record each comparison; the number then counts those records. The daily repository counts (stars, newest push) do not count: they read the repository, not the page's facts. |
| Community corrections accepted | "Report outdated info" reports an admin marked done in the month, then also the suggestions approved through "Suggest a correction" (B12, once built) | Counted from Correction.doneAt. |
| "I built this" photos received | Photos of their own build that people sent in the month | **Not counted yet**: the feature waits for the lawyer (item 17). |

## What follows from it

- The "Before you build" card and "Suggest a correction" (B12): the third
  and second parts of the sentence, on every robot page. Proposal:
  docs/proposals/B12-before-you-build.md.
- The weekly update from a repository's newest commit (track B): the
  first part. Until it exists, the first number is not counted.
- "I built this" (item 17): proof that a page leads to a real robot.
