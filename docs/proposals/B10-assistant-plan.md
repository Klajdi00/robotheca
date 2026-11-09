# B10: the build assistant for signed-in users: the plan

For the owner, 2026-11-08 (track A). **The plan only: nothing is built
or switched on.** The limits are your spending decision. Every figure
below names its source; the real average cost per question comes from
the live ledger, which the lead reads for you (the last part).

## Who can use it today

- **Admins only.** The live site runs with ASSISTANT_ENABLED="admins"
  since the deploy of 2026-10-23 (docs/STATUS.md); the whole assistant,
  the mascot included, shows to admins only (docs/OWNER_QUEUE.md).
- The code has three settings (src/lib/assistant/flag.ts): off, "admins",
  and "1" for everyone. Asking already needs a signed-in account: the
  question route refuses anyone signed out
  (src/app/api/assistant/route.ts). So **"1" means every signed-in
  person**, and nothing else is needed to open it to signed-in users
  beyond that setting.

## Which model

- **qwen3.6-35b-a3b on Scaleway (Paris)**, chosen by you on 2026-10-23
  after the 20-question test (22 of 22), with **Mistral Small 3.2** as
  the fallback when it fails (20 of 22 in the same test)
  (src/lib/assistant/model.ts, docs/assistant/model-test/run-2026-10-23/).
- Embeddings: qwen3-embedding-8b, also on Scaleway.
- Prices (src/lib/llm/prices.ts, Scaleway's page read 2026-10-15 and
  again on 2026-10-23, before tax, in euros): qwen3.6 €0.25 in / €1.50
  out per million tokens; Mistral Small 3.2 €0.15 / €0.35; embeddings
  €0.10.

## What protects the money today (all in the code)

| Protection | Today | Where |
|---|---|---|
| Signed-in only | yes | the question route |
| Questions per person per day | 20 (ASSISTANT_DAILY_LIMIT) | src/lib/assistant/ask.ts |
| Questions per person per minute | 5 | same |
| Question length | 500 characters | same |
| Answer length | 1,200 tokens at most | same |
| Monthly cap in euros | €20 (ASSISTANT_BUDGET_EUR), checked before every call from the ledger | src/lib/llm/spend.ts |
| At the cap | "The assistant is resting until <the 1st of next month>." | src/components/assistant/ask-panel.tsx |
| Every call recorded | the ledger (LlmSpend, scope "assistant"), in euros, never converted | src/lib/llm/spend.ts |
| A backup | a Scaleway billing alert (Scaleway itself has no spending cap) | docs/AI_ASSISTANT.md §1.8 |

The monthly cap also counts the indexing of robot pages (the same
scope). Indexing all 466 robots cost €0.24 on 2026-10-23
(docs/STATUS.md), so a full re-index after a deploy uses a small part of
the month.

## What it costs per question

- **Estimate, from the research** (docs/AI_ASSISTANT.md §1.6, prices of
  2026-10-15, assuming 6,300 tokens in and 600 out per question, read as
  ±30%): about **€2.51 per 1,000 questions** on qwen3.6, **€1.19** on
  Mistral Small 3.2. Every 700 tokens of system prompt add €0.18 per
  1,000 on qwen3.6, and conversations now carry up to three earlier
  questions and answers (src/lib/assistant/chat.ts), which the estimate
  predates: the real figure is likely higher.
- **The real figure**: the lead reads it from the live ledger (below).
  It replaces the estimate in the table that follows before you decide.

## How many questions a budget pays for

At the research's estimate (€2.51 per 1,000 on qwen3.6), before the real
figure replaces it. Scaleway bills in euros: a budget is set in euros
(the code never converts), so "about $7" becomes a euro figure you choose.

| Monthly cap | Questions a month, qwen3.6 | Questions a month, Mistral Small 3.2 |
|---|---|---|
| €7 | about 2,800 | about 5,900 |
| €10 | about 4,000 | about 8,400 |
| €20 | about 8,000 | about 16,800 |

(cap ÷ cost per 1,000 × 1,000, rounded; the same ±30%, and less for the
reasons above.)

## A safe plan around $7 a month

1. **Signed-in users only**: ASSISTANT_ENABLED="1" (asking already needs
   an account).
2. **A monthly cap of €6 or €7** (ASSISTANT_BUDGET_EUR): your choice of
   the euro figure.
3. **10 questions per person per day** (ASSISTANT_DAILY_LIMIT=10, down
   from 20), so one person cannot use a large part of a small budget.
4. **When the cap is reached**, "The assistant is resting until <the
   1st of next month>." (exists).
5. **The model: keep qwen3.6.** It is the only one that scored 22 of 22
   in the 20-question test; Mistral Small 3.2 is about half the price
   but scored 20 of 22 (one question unanswered, one about the wrong
   robot: docs/assistant/model-test/run-2026-10-23/scores.md), and Mistral retired it from its own API on 31 July
   2026 (docs/AI_ASSISTANT.md §1.5), so Scaleway may follow with 3
   months' notice. A cheaper model would double the questions, at a
   lower quality; the cap already holds the money either way.
6. **An alert for you at 80% of the cap**: not built today. Proposed: the
   server check that already sends your alerts adds "The assistant has
   used 80% of this month's budget".

Everything in 1 to 5 is settings in the server's .env (the lead changes
them on your go); 6 is about ½ day of code.

## What is missing before signed-in users

- **Your test and yes** on the assistant for everyone (it has been
  admins-only since 2026-10-23).
- **The real cost per question** from the ledger (the lead).
- **The 80% alert** (point 6, ½ day), recommended before opening it.
- **Many accounts, one person**: the daily limit is per account. The
  sign-up limits (docs/SIGNUP_SPAM.md) slow new accounts, and the monthly
  cap holds the money whatever happens; no other change proposed.
- /privacy already describes the questions ("When you ask the build
  assistant", live since 2026-10-23): no change, unless the limits'
  numbers are written there (they are not today).

## For the lead: the figures to read from the live ledger

Read only, with the owner's go (a read of the live database):

1. For each month since 2026-10-23: the number of questions (rows of
   AssistantQuestion), and the euros spent in LlmSpend with scope
   "assistant", split by kind ("assistant.answer", "assistant.embed")
   and by model.
2. The average euros per question: the answers' and the questions'
   embeddings (kind "assistant.embed" with a question) divided by the
   number of questions; the indexing (embeddings of pieces) apart.
3. The share of answers given by the fallback model.

With those, the table above is recomputed with the real cost per 1,000.

## Questions for you

1. **Open the assistant to signed-in users** after the 80% alert and
   your test? *Recommended: yes.*
2. **The monthly cap**: €6, €7, or another figure? *Recommended: €7 the
   first month, then decided from the real figures.*
3. **The daily limit per person**: 10? *Recommended: 10.*
4. **The model**: keep qwen3.6? *Recommended: yes.*
5. **The 80% alert** (½ day): build it? *Recommended: yes, before
   opening.*
