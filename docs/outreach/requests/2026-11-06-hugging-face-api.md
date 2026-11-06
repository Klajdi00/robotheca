# Email: reading AI models' public figures through Hugging Face's API (draft)

**Sent by the owner on 2026-11-06**, in their own words, to
legal@huggingface.co ("I sent the message myself today"); this draft was
not needed. The figures stay off until Hugging Face answers; **with no
answer by 20 November, tell the owner**.

Drafted 2026-11-06 for the owner (their answer 2 of that day: "option A",
sent by the owner from contact@robotheca.org). /bot says RobothecaBot
reads GitHub only and "Before reading one, we ask that platform": this is
that question. The figures (layouts step 3, docs/LAYOUTS_PLAN.md) stay
switched off (HUB_FIGURES unset) until Hugging Face answers; with no
answer two weeks after it is sent, the owner is told.

Facts behind it, read 2026-11-06: 87 published AI models on Robotheca
have their weights on huggingface.co (read-only count on the server);
the request is `GET https://huggingface.co/api/models/{repo}` with
`expand=downloads, likes, safetensors, gated` (the fields
huggingface_hub's model_info asks for); the job (src/lib/software/
hub-job.ts) reads each model once a day, at most 60 an hour, 3 seconds
apart, stops at a 429 and when fewer than 50 requests are left in the
RateLimit window. All 87 have a weights licence recorded, so each page
shows its "Model card on Hugging Face" link (the same count). The
address: Hugging Face's terms of service say
"contact us at legal@huggingface.co with any question or concern!".

**To:** legal@huggingface.co
**From:** contact@robotheca.org

---

**Subject:** Reading public model figures through the Hub API, once a day

Hello,

I run Robotheca (https://robotheca.org), an open library of open-source
robots and of the software and AI models they run on. Before our program
reads anything from a platform other than GitHub, we ask that platform
first, so here is our question.

On each AI model's page on Robotheca, we would like to show three of its
public figures from Hugging Face: its parameter count (from the
`safetensors` total), its downloads in the last 30 days, and its likes,
plus whether access is gated. That is 87 models today.

- How: your official Hub API, `GET /api/models/{repo}` with `expand` for
  those fields only; anonymous; as "RobothecaBot/1.0
  (+https://robotheca.org/bot)", the page that says what our program reads.
- How often: once a day per model, a few seconds apart, never more than
  60 requests an hour. It stops at the first 429 and follows your
  RateLimit headers.
- What we show: the figures as you give them, with the day they were
  read, never estimated or changed. Each model's page on Robotheca links
  to its model card on Hugging Face, and we host no weights or files.

Is this fine with you? If you would rather we use a token, another
endpoint or a lower frequency, we will follow your advice. Until we hear
from you, this stays switched off.

Thank you,

Klajdi Haka
Robotheca, https://robotheca.org
contact@robotheca.org
