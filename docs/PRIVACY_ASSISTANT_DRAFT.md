# The build assistant: the /privacy wording (DRAFT)

**STATUS: APPROVED 2026-10-23 by the owner, with one addition in "When
you ask the build assistant", after "to stop abuse": "A Robotheca
administrator may read them for these purposes." Yes to the panel line
(§3) and to the /terms line (§4). Applied to /privacy, /terms and the
panel; live with the assistant's deploy (admins only), after the owner's
go. The safety warnings (§5) wait for the owner's reading.**

## 1. What the code does (checked on 2026-10-23)

- **Asking needs an account.** The panel is shown only while the
  assistant is open to the visitor (ASSISTANT_ENABLED); browsing needs
  none.
- **Stored per question** (table AssistantQuestion, src/lib/assistant/ask.ts):
  the account, the robot page it was asked on (none on "What can I
  build?"), the question, the outcome, the answer, what the answer cites
  (each piece's title, file and robot), the AI model that answered and the
  ones tried before it, a fingerprint (sha256) of the answer, the time.
- **Not stored with the person:** what a call cost. The spending record
  (LlmSpend) holds the model, tokens, amount and robot, never the account.
- **Deleted after 30 days** by the worker, every hour (deleteOldQuestions);
  the encrypted backups keep 30 days, as for everything else.
- **In "Download my data"** (questionsToTheAssistant) and **deleted with
  the account** (the table's link to the account deletes in cascade).
- **Sent to Scaleway (Paris)** by Robotheca's server, never by the
  browser: the question (to find the pieces, and to answer) and the pieces
  of the robot's documents chosen for it. Not the name, the email address,
  the account or the IP address.
- **Scaleway's own terms**, read again on 2026-10-23: "By default we apply a
  Zero Data Retention Policy"; "Your data is not used for training,
  retraining, or improving the base models"; "not accessible to the
  creators of the underlying large language models"; only "in the event of
  misuse harming the service functionality" may it store a request "for up
  to two weeks, only to reproduce, investigate, and fix the underlying
  issue" (https://www.scaleway.com/en/docs/generative-apis/reference-content/data-privacy/,
  reviewed by Scaleway on 3 October 2025). Its Specific Conditions for AI
  Services (07/04/2026, §4.4) say the same. Scaleway's Data Processing
  Agreement (1 June 2024) applies to the whole account, accepted with its
  General Terms (docs/DPA.md).
- **Anthropic is not involved** in the assistant (Claude was only the test's
  comparison); its line on /privacy does not change.

## 2. The /privacy text, section by section

### New section, after "When you sign in"

> **When you ask the build assistant**
>
> The build assistant is an AI that answers questions about a robot from
> its documents on Robotheca. You need to be signed in to ask. When you
> ask, we store your question, the answer, the parts of the documents it
> cites, the AI model that answered and the robot page you asked on,
> linked to your account. We use them to answer you, to count your
> questions against the daily limit, to check and correct wrong answers,
> and to stop abuse. They are deleted after 30 days. What each answer cost
> is recorded without your account.
>
> Please don't write personal or sensitive information in your questions.

### "Why we may use it": one more line

> Your questions to the build assistant and its answers: to answer you
> (Art. 6(1)(b)); keeping them 30 days to check answers and limit abuse:
> our legitimate interest (Art. 6(1)(f)).

### "How long we keep it": one more line

> Questions to the build assistant and their answers: 30 days, deleted
> automatically.

### "Who else is involved": the Scaleway line becomes

> **Scaleway** (France) stores the encrypted database backups, and runs
> the AI model that writes the build assistant's answers, in Paris. It
> receives your question and the parts of the robot's documents used to
> answer it, sent by our server: not your name, your email address or your
> IP address. Scaleway keeps no question or answer after answering, uses
> none to train AI models and shares none with the model's makers; only a
> request that harms its service may be kept, for up to two weeks, to fix
> the problem.

### "Your data, your choice": two lists grow

> **Download my data:** a JSON file with everything above (profile,
> sign-ins, sessions, imports, the robots you manage or suggested, your
> questions to the build assistant). Sign-in tokens are left out.
>
> **Delete my account:** your profile, sign-ins, sessions, imports and
> questions to the build assistant are deleted. (The rest unchanged.)

The date at the top becomes the day it goes live.

## 3. On the panel itself (not a legal page)

The CNIL's advice on chatbots asks to warn people not to share sensitive
data. Proposed: one more sentence at the end of the panel's AI notice,
"Please don't include personal or sensitive information." (the panel
today: "AI assistant. You are chatting with an AI, not a person. It
answers only from this robot's documents on Robotheca and links to where
each answer comes from. It can be wrong: check the creator's guide before
you cut, solder, charge or plug anything in.").

## 4. /terms (a legal page too; the owner's choice)

Proposed in docs/AI_ASSISTANT.md §1.11, one line: "The build assistant is
an AI. Its answers can be wrong and are not professional or legal advice.
Check the creator's guide before cutting, soldering, charging or plugging
anything in." Recommended in the same deploy.

## 5. The three safety warnings (src/lib/assistant/notices.ts)

**APPROVED 2026-10-23 by the owner, with two additions:** "Never
short-circuit the terminals." after "Don't use a swollen or damaged
battery."; "wear eye protection" after "use a stand" (the soldering text
now reads "…use a stand, wear eye protection, and wash your hands…"). The
texts below are the drafts as shown; the code holds the approved ones,
word for word (tests/unit/assistant/notices.test.ts). For later, not this
deploy: a fourth warning for moving parts (the owner's request).

Shown above an answer when the question, the answer or a cited piece
mentions the subject (in English, Chinese, Japanese, Korean and French
words), and the licence line under licence answers:

- **Batteries.** "Lithium batteries can catch fire. Charge them only with
  a charger made for that battery, never unattended, on a surface that
  can't burn. Don't use a swollen or damaged battery. Follow the creator's
  and the battery maker's instructions."
- **Mains.** "Mains electricity can kill. Use a closed, certified power
  supply, and have a qualified person do any wiring on the mains side.
  Never work on a circuit that is plugged in."
- **Soldering.** "A soldering iron burns. Work in an airy place, use a
  stand, and wash your hands after handling solder."
- **Licences** (approved by the owner on 2026-10-23): "This is not legal
  advice."

## 6. Not decided here (for the lawyer list)

Whether a data protection impact assessment is needed (probably not for
this use), and how the new Product Liability Directive treats free AI
software (docs/AI_ASSISTANT.md §1.11).
