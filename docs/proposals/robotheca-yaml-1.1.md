# robotheca.yaml 1.1: the proposal

For the owner, 2026-11-11 (track A). **Nothing in spec/, the checker,
the generator or any page changes before the press week** (about 19
November); 1.1 is built after it.

**Your answers of 11 November are in: section 14 lists each one, section
15 answers your five questions, section 16 is the calendar to
mid-December and January.** The field list below is updated to them
(`countries` is a list; kits carry your two conditions). What is still
open is marked "open" in section 14.

The summary and sections 14 to 16 are the pages to read. The
field-by-field part in the middle is the reference.

## 1. In short

- 1.1 adds **optional** fields only. A file that says version "1.0" or
  "0.1" stays valid, forever, and is read exactly as today. The short
  file (seven required fields) stays the whole of what a
  creator must write.
- A file uses the new fields by saying `format_version: "1.1"`. As in
  1.0, a new field in a file that says an older version is refused with
  one clear line: "… came in version 1.1. To use it, write
  format_version: "1.1" at the top of the file."
- Every field you listed is here, in **eleven groups**. Each one has a
  place where it shows (the Robot ID card's front or back, or the
  passport, which is the robot page's print version). I kept one test
  from the 1.0 text ("a field nobody fills in is worse than no field"):
  **no field without a place where a visitor sees it**.
- B13's fuller spec sheet is folded in: its rows are defined once, as
  keys of `specs`, with a type and a unit each. The robot page's spec
  table and the card's back read the same keys.
- The editor line is a comment on the file's first line, never a key.
  One address that never changes in a creator's file (section 6).
- The generator becomes a form with boxes, prefilled from what the
  repository says, with the checker running as the creator types
  (section 8).
- **What stays Robotheca's own decision, whatever a file says:** the
  licences (always read from the licence files), "Ready to build",
  commercial use, whether a kit or a photo is shown, the score, Sim-ready,
  and whether an install command is shown. 1.1 does not change one licence
  rule.
- Three things in this proposal are **my additions**, not on your list,
  each small and marked: `language` (which language the file's texts are
  in), `countries` (how a creator corrects the origin, for the
  stated-location rule you approved; a list, as you decided) and `media.hero_alt` (the photo's
  description for blind readers). Say no to any of them and it comes out.
- Effort after the press week: **14 to 16.5 days to the release**, with
  several robots in one repository and without the generator's form (3
  to 4 days more), each step "Ready for the check" on its own. Section
  16 has the calendar; section 10 is the first count, kept for the
  tests it lists.

## 2. The rules 1.1 keeps

From the 1.0 text, unchanged:

1. **Versions 1.x only add optional fields.** Nothing is removed, no
   meaning changes. So the fields 1.0 already has for time, tools and
   simulation keep their names and places (`build_time_hours`,
   `print_time_hours`, `tools`, `files.urdf`, `files.mujoco`,
   `files.simulation`): 1.1 adds beside them, it does not move them.
2. **Small first.** Nothing new is required.
3. **Paths, not copies.** Files stay in the repository; a photo, a
   changelog or install instructions are pointed to, not pasted in.
4. **Facts, not labels.** The file states what the creator knows. What a
   website concludes from it is that website's decision.
5. **Stable vocabulary.** Fixed English words where tools must compare
   (a relation, a language code); free words, with suggestions, where
   people describe (materials, skills), as `tools` does today.
6. **Safe to show.** Every text, link and path comes from a repository
   nobody controls: the same limits as 1.0 (web addresses start with
   http:// or https://, paths stay inside the repository), and for the
   new longer texts, plain Markdown without HTML or pictures.

One new rule, for the texts 1.1 adds:

7. **The creator's words stay the creator's.** Capabilities and safety
   notes are shown as what the creator says ("The creator says…"),
   never as Robotheca's own claim, and Robotheca never writes them in a
   creator's place.

## 3. How to read the field list

For each field: its **name** and type; an **example**; the **card**
part it fills; what Robotheca reads **today** for the same fact; the
**checker**'s message when it is wrong; how the **form** fills it.

The card's parts, as I read them from the briefs (I have not seen your
mock-ups; track C corrects this mapping if the back is laid out
differently):

- **Front** (before the press week, track C): the photo, the name and
  summary, the RBT number, the type, the level, the joints, the cost,
  hands-on and print time, the brain, the licences and commercial use,
  the score, the QR code, the seal.
- **Back** (after 1.1): the spec table, what it can do, the build facts,
  the official kit, the software and its install command, the simulation
  files, the safety notes, who made it, what it is based on, its version.
- **Passport** (the robot page's print version): everything above plus
  the long description, the changelog link, the demo video's address.

"Today" names where the site gets the fact now. Where it says **nothing**,
the site shows nothing today and 1.1 is the first source.

The checker's messages are written in the style of the ones that exist
(src/lib/robot-yaml/errors.ts). Each new field also gets the standard
message when it sits in an older file: "<field> came in version 1.1. To
use it, write format_version: "1.1" at the top of the file."

## 4. The fields

### Group 1: describe it

**`description`**: text in Markdown, at most 2,000 characters.

- Example:
  ```yaml
  description: |
    A desk arm with six joints, printed in PLA.
    It learns a task from about fifty demonstrations with LeRobot.
  ```
- Card: passport (the page's "About" section).
- Today: the README, shown when its licence allows; and "About", written
  by Robotheca from the repository's documents (Robot.about).
- Checker: "description must be at most 2000 characters (it has 2310)."
  And a new message: "description must be plain Markdown: no HTML tags
  and no pictures. Link to a picture instead."
- Form: a text box, empty. Under it, the README's first paragraph as a
  suggestion to copy in with one button ("From your README: use this"),
  word for word, never rewritten.
- Why 2,000: the README stays the long text (paths, not copies); this is
  the paragraph a reader sees before opening it. Shown through the
  renderer READMEs already use (raw HTML left out, outside pictures
  turned into links).

**`capabilities`**: a list of at most 8 lines, each at most 120
characters: what the robot can do, in the creator's words.

- Example:
  ```yaml
  capabilities:
    - Picks up and places objects up to 200 g
    - Learns a task from demonstrations (LeRobot)
  ```
- Card: back ("What it can do").
- Today: "About → capabilities", written by Robotheca from the
  repository's documents. With the field, the creator's own lines come
  first, under "The creator says it can".
- Checker: "capabilities[2] must be at most 120 characters (it has
  164)." New: "capabilities can have at most 8 lines (it has 11)."
- Form: up to eight one-line boxes ("Add a line"), empty.

**`language`** (my addition): the language the file's texts are written
in, as a language code (`en`, `ja`, `zh-Hans`, `pt-BR`).

- Example: `language: ja`
- Card: none by itself; it decides which summary the front shows.
- Today: nothing. The spec never said which language `summary` is in;
  the site assumes English, and a Chinese or Japanese summary would be
  shown as it is.
- Checker: new, "language must be a language code such as en, ja or
  pt-BR (you wrote "Japanese")."
- Form: a short list (English first), "English" chosen.
- Why: without it, `translations` (below) cannot say what it translates
  from. Absent means English.

**`translations`**: for each language code, the `summary` (at most 200
characters, as the summary itself) and, when it differs, the `name` (at
most 80).

- Example:
  ```yaml
  translations:
    fr:
      summary: Un bras de bureau à six axes, à imprimer et assembler.
    ja:
      summary: 自分で印刷して組み立てる6軸のデスクアーム。
  ```
- Card: front, later (the summary in the reader's language).
- Today: nothing. The site is in English; guides in Chinese, Japanese
  and Korean are translated into English by Robotheca (the Translation
  table), summaries are not.
- Checker: "translations.fr.summary must be at most 200 characters (it
  has 231)." New: "translations: "french" is not a language code. Write
  a code such as fr, ja or pt-BR."
- Form: "Add a language": a code and the summary in that language.
- First use, small: when `language` is not English and
  `translations.en.summary` exists, the page shows the English one. The
  rest waits for the site's other languages. Shaped as
  `translations.<code>.<field>` so a later 1.x can add `description`
  there without changing anything.

### Group 2: the spec sheet (B13, folded in)

`specs` stays a free list of keys and values: any key a creator writes
is still allowed, as in 1.0. **New in 1.1: thirteen keys are defined**,
each with a type and a unit, so tools can compare them (and so track C's
degrees-of-freedom filter has a number to read). Six of them were 1.0's
"suggested keys"; in a 1.1 file they are now checked.

| Key | Type | Row in the table | Example |
|---|---|---|---|
| `dof` | whole number, 1 or more | Degrees of freedom | `dof: 6` |
| `height_cm` | number above 0 | Size | `height_cm: 42` |
| `width_cm` | number above 0 | Size | `width_cm: 18` |
| `length_cm` | number above 0 | Size | `length_cm: 25` |
| `reach_mm` | number above 0 | Size | `reach_mm: 380` |
| `weight_kg` | number above 0 | Weight | `weight_kg: 1.4` |
| `payload_kg` | number, 0 or more | Payload | `payload_kg: 0.25` |
| `speed_m_s` | number, 0 or more | Speed (top speed of a robot that moves) | `speed_m_s: 0.5` |
| `battery_wh` | number above 0 | Power | `battery_wh: 55` |
| `power` | text, at most 120 | Power | `power: "12 V 5 A supply"` |
| `actuators` | text, at most 200 | Actuators | `actuators: "6 × Feetech STS3215"` |
| `compute` | text, at most 200 | Compute (the card's "brain") | `compute: "Raspberry Pi 5, 8 GB"` |
| `sensors` | text, at most 200 | Sensors | `sensors: "2 USB cameras, IMU"` |

The table's last row, Software, reads `software.framework` and
`software.ros_version`, which exist.

- Card: `dof` and `compute` on the front ("joints" and "the brain", when
  stated); the whole table on the back and the passport.
- Today: `specs` as the creator's file or Robotheca's card states them,
  shown in the order written, with labels guessed from the key
  (src/lib/robots/specs.ts). Sensors are also read from the parts list
  and the README, as tags an admin confirms (/admin/sensors): those tags
  stay; `specs.sensors` is the creator's own sentence beside them.
- Checker, with the unit in the message: "specs.weight_kg must be a
  number, in kilograms: write 1.4, not "1.4 kg"." "specs.dof must be a
  whole number." "specs.compute must be at most 200 characters (it has
  260)."
- Form: one box per key with its unit written beside it, all empty.
  Nothing is filled from the repository: a spec is the creator's
  statement, and the repository reading gives no figure we could offer
  without guessing.
- Rule kept from B13: a row shows only when stated. No "Unknown" in
  this table.
- Checked against what exists: the seed files and the import's own
  card already write `dof`, `height_cm`, `weight_kg`, `payload_kg` and
  `reach_mm` as numbers, so they fit as they are. The table reads the
  same keys from 1.0 files too (where they are not checked: a value
  written as text there is shown as written). Other keys in use today
  (`gripper`, `payload_1d_g`, `cable_length`) stay free keys, below the
  table.
- Not added (small first): supply voltage, battery life. A creator can
  write them as free keys (`voltage_v: 12`); they show below the table.

### Group 3: the build

Hands-on time and printing hours exist (`build_time_hours`,
`print_time_hours`), and so does `tools`. 1.1 adds four fields beside
them.

**`print_filament_g`**: number, 0 or more: the filament for all printed
parts, in grams.

- Example: `print_filament_g: 850`
- Card: back ("Printing: 34 h, 850 g of filament").
- Today: nothing as a figure. The cost row says "excluding 3D-printing
  filament" when the parts list has no filament line; with this field it
  can say how much filament that is.
- Checker: "print_filament_g must be 0 or more." "print_filament_g must
  be a number, in grams: write 850, not "850 g"."
- Form: a number box with "g" beside it, empty.

**`print_bed_mm`**: the smallest printer bed the largest part fits on:
`x` and `y` in millimetres, `z` (height) optional.

- Example: `print_bed_mm: { x: 220, y: 220, z: 250 }`
- Card: back ("Fits a 220 × 220 mm bed").
- Today: nothing.
- Checker: "print_bed_mm.y is required." "print_bed_mm.x must be a
  number, in millimetres."
- Form: three number boxes (width, depth, height), empty.

**`materials`**: a list of at most 12 words, each at most 40 characters.
Suggested words: "PLA", "PETG", "ABS", "TPU", "Aluminium extrusion",
"Plywood", "Acrylic", "Carbon fibre". Any other word is allowed.

- Example: `materials: ["PLA", "TPU"]`
- Card: back.
- Today: nothing as a fact.
- Checker: new, "materials can have at most 12 words (it has 15)."
  "materials[3] must be at most 40 characters (it has 58)."
- Form: a text box, one per line, the suggested words listed under it.

**`skills`**: the same shape as `materials`. Suggested words: "3D
printing", "Soldering", "Crimping connectors", "Python", "Linux command
line", "CAD".

- Example: `skills: ["Soldering", "Python"]`
- Card: back ("Skills needed").
- Today: the level (Beginner, Intermediate, Advanced) and `tools`.
- Checker and form: as `materials`.

### Group 4: the official kit

**`kits`**: a list of at most 5. Each: `seller` (required, at most 80
characters), `url` (required, the order page), `name` (at most 80),
`price` (`amount` and `currency`, as `estimated_cost`), `note` (at most
200: what it includes).

- Example:
  ```yaml
  kits:
    - seller: Example Robotics
      name: Complete kit
      url: https://example.com/shop/desk-arm-01
      price: { amount: 249, currency: EUR }
      note: All parts and printed pieces; no tools.
  ```
- Card: back, **only when Robotheca reads the licences as allowing
  commercial use** (the rule on every page today: no "buy a kit" under a
  non-commercial licence, nor under an unknown one). The file may state
  a kit; showing it is Robotheca's decision.
- Today: kits checked by hand on the maker's own page
  (src/lib/robots/maker-kits.ts: one today, Asimov 1), and "Order this
  board" links found in the README. A price is shown only in your own
  words.
- Checker: "kits[0].url is required." "kits[0].url must start with
  https:// or http://." "kits[0].price.currency must be a three-letter
  ISO 4217 currency code in capitals, like EUR or USD."
- Form: "Add a kit": seller, address, name, price, note, empty.
- Why a list: several projects name more than one seller of the same
  kit. The card's back shows the first; the page lists all.
- A price written by the creator in their own file, with its currency,
  is the creator's statement and is shown as "as the creator lists it",
  with the date of the commit the file was read at (no price without
  its date), never converted in the file (question 4).
- **Your two conditions (11 November), part of the build:** (1) a kit
  shows only after a person at Robotheca has opened its order link and
  checked it is the creator's or the named seller's own page; a link
  that changes at a later reading hides the kit again until a person
  has checked the new one (the same list as "Order this board":
  checked, by whom, when). (2) **No Robotheca code ever goes on a kit's
  link**: it is shown exactly as the creator wrote it, and the code that
  adds Robotheca's own affiliate codes leaves kit links out, with a test
  that says so.
- `external_links` of type `shop` stays for other shop pages (a parts
  store); `kits` is for the whole robot as a kit.

### Group 5: the software and its install command

`software.framework` and `software.ros_version` exist. 1.1 adds three
fields inside `software`.

**`software.stack`**: a list of at most 10 names, each at most 60
characters: the main software the robot runs on, as the creator names
it.

- Example: `stack: ["LeRobot", "PyTorch", "ROS 2 Jazzy"]`
- Card: back ("Runs on").
- Today: `software.framework`, and the software pages a person linked
  to the robot ("Works with").
- Checker: new, "software.stack can have at most 10 names (it has 12)."
- Form: a text box, one per line. As a hint, the marker files found in
  the repository are named ("Found: package.xml, platformio.ini"); the
  creator writes the names.

**`software.install`**: a list of at most 10 lines, each one command of
at most 200 characters, exactly as the creator's own instructions give
them.

- Example:
  ```yaml
  software:
    install:
      - git clone https://github.com/example/desk-arm-01
      - pip install -e desk-arm-01
  ```
- Card: back, **only after the review that install commands already
  get** (docs/REVIEW_RULES.md, rule 8): standard tools only, a download
  piped into a shell never shown (the page links to the creator's
  instructions instead), each approval recorded. The file is the
  creator's own source for the command, copied word for word at the
  pinned commit; nothing about the review changes.
- Today: install commands exist for software entries only ("Use it"),
  copied by hand from the creator's documents. Robots have none.
- Checker: "software.install[1] must be at most 200 characters (it has
  245)." New: "software.install[0] must be one line: write each command
  as its own line of the list." And a **note** (the file stays valid):
  "software.install[0] pipes a download into a shell. Robotheca will
  link to your install instructions instead of showing this command."
- Form: never composed. The form lists the command blocks found under
  the README's install or setup heading, each with a box to tick; ticked
  ones are copied word for word. A creator can also type lines.
- Tools must never run these lines. The spec says so in its own
  paragraph.

**`software.install_doc`**: a path in the repository to the install
instructions.

- Example: `install_doc: docs/install.md`
- Card: back (the link shown when the command is not).
- Today: nothing for robots; `files.docs` points to the whole
  documentation folder.
- Checker: "software.install_doc must be a path inside the repository,
  like docs/build.md (no "..", no leading "/")."
- Form: a choice among the Markdown files found, empty by default.

### Group 6: the simulation files

1.0 has three: `files.urdf`, `files.mujoco` and `files.simulation` (a
folder). I propose three candidates, **each added only if a count on the
live data shows robots that have such a file** (a read-only count the
lead runs from the stored file lists; step 0 of the build):

| Field | What | Example |
|---|---|---|
| `files.xacro` | the main Xacro file (a URDF with macros) | `xacro: urdf/arm.urdf.xacro` |
| `files.sdf` | the robot's SDF file (Gazebo) | `sdf: sim/model.sdf` |
| `files.usd` | the robot's USD file (Isaac Sim) | `usd: sim/arm.usd` |

- Card: back, as a plain list of the files stated ("Simulation files:
  URDF, MuJoCo"). **No tick and no "Sim-ready"**: that label is your
  pending decision, and a file's presence is not a test.
- Today: URDFs and Xacro files are found by the repository reading.
  A Xacro file is never expanded (that would mean running the
  repository's code): the import names the file and the command that
  makes a URDF from it. MuJoCo files are found by the Sim-ready check.
- Checker: the path message, as every `files.*` field.
- Form: a choice among the files of that kind found in the repository.

### Group 7: safety notes

**`safety_notes`**: a list of at most 8 lines, each at most 200
characters, in the creator's words.

- Example:
  ```yaml
  safety_notes:
    - The gripper can pinch fingers. Keep hands clear while it moves.
    - "LiPo battery: charge it with a balance charger, never unattended."
  ```
- Card: back, **only the creator's own notes** (your rule). Robotheca
  never writes, completes or rephrases a safety note, and no AI does.
- Today: nothing on robot pages.
- Checker: "safety_notes[1] must be at most 200 characters (it has
  240)." "safety_notes can have at most 8 lines (it has 9)."
- Form: one-line boxes, empty, never prefilled.
- Two points for you, because they are public words (question 5):
  the line shown with them, proposed: "Safety notes from the creator.
  Robotheca has not checked them, and the list may not be complete." And
  when a file has none: the page says **nothing** (no "no safety notes",
  which would read as "safe").
- Considered and left out: a fixed list of hazards to tick (mains
  voltage, LiPo, laser…). A hazard not ticked would read as absent. The
  classroom collection keeps its check by a person.

### Group 8: media

**`media.hero`**: a path in the repository to the one picture that
shows the robot best.

- Example: `hero: docs/images/arm-front.jpg`
- Card: front (the photo).
- Today: the photo is chosen by Robotheca by its content and looked at
  by eye; `files.images` lists pictures without saying which is the
  main one. With the field, the creator's choice comes first. Unchanged:
  the photo shows only when its licence allows, and a person still looks
  at it before it is trusted (the picture must be the robot).
- Checker: the path message. New: "media.hero must be a picture: a
  .jpg, .jpeg, .png, .webp or .gif file."
- Form: a choice among the pictures found, the best-ranked one chosen,
  each with a small preview.

**`media.hero_alt`** (my addition): what the picture shows, at most 160
characters, for people who cannot see it.

- Example: `hero_alt: A white six-joint arm on a desk, gripper open.`
- Card: front (read by screen readers in place of the photo).
- Today: every photo is described as "<name>, photo from its
  repository".
- Checker: "media.hero_alt must be at most 160 characters (it has 201)."
- Form: a one-line box under the photo choice.

**`media.video`**: the web address of one demo video.

- Example: `video: https://www.youtube.com/watch?v=EXAMPLE`
- Card: passport (the address, printed); on the page, **a link, never a
  player inside the page**: a player from another site would send every
  visitor's address to that site, which /privacy does not allow today.
- Today: `external_links` of type `video`, shown as links. `media.video`
  names the one to put first; the others stay where they are.
- Checker: "media.video must start with https:// or http://."
- Form: one box; prefilled with the first `video` link when the creator
  already has one.

### Group 9: who made it

**`authors`**: a list of at most 20: the people or the team who designed
the robot. Each: `name` (required, at most 80), `github` (a login),
`url` (a web address).

- Example:
  ```yaml
  authors:
    - name: Ada Example
      github: ada-example
    - name: Example Robotics Lab
      url: https://lab.example.org
  ```
- Card: back ("Made by"); the page's credit line.
- Today: the repository's owner on GitHub ("created by @owner"); a team
  and its members for robots credited by hand
  (src/lib/robots/team-credits.ts: one today). `maintainers` (1.0) says
  who answers today, which is not always who designed it.
- Checker: "authors[0].name is required." "authors[1].url must start
  with https:// or http://."
- Form: the first line prefilled with the repository owner's login, to
  confirm or change; "Add a person".
- `maintainers` entries get the same optional `url` in 1.1.
- Nothing new is collected about anyone: the names come from the
  creator's public file, as `maintainers` do today.

**`countries`** (my addition, for the stated-location rule; **a list,
the owner, 2026-11-11**): where the project is made, as two-letter ISO
3166-1 codes, at most 5. Kosovo's code in common use, `XK`, is accepted.

- Example: `countries: ["US", "CA"]` (a project of a lab in New York and
  one in Toronto); most files have one: `countries: ["JP"]`.
- Card: back ("Made in"), and the country collections: a robot shows in
  each of its countries.
- Today: one origin per robot: the platform's or the organisation's
  region; with the rule you approved, a person's GitHub location when
  it clearly names one country. This field is how a creator **corrects
  or states it themselves**, and it wins over every reading.
- Checker: new, "countries[0] must be a two-letter ISO 3166-1 code in
  capitals, like JP or FR (you wrote "Japan")." "countries can have at
  most 5 codes (it has 7)." And the quoting rule of section 15 ("NO"
  for Norway is written in quotes).
- Form: a list of countries to tick; one prefilled only when the owner's
  stated location clearly names one country, marked "from your GitHub
  profile: check it". Never guessed from a name or a language.
- On Robotheca: a robot's origin becomes a list (one more empty column;
  today's single origin stays its first entry), in step 2's days.

### Group 10: what it is based on

**`based_on`**: a list of at most 10. Each: `name` (required, at most
80), `repository` (required, a web address), `relation` (`variant`: another
version of the same robot; `remix`: a different robot derived from it;
`includes`: it uses that open design as one of its parts), `note` (at
most 200).

- Example:
  ```yaml
  based_on:
    - name: SO-100
      repository: https://github.com/example/so-100
      relation: variant
      note: Longer forearm, same servos.
  ```
- Card: back ("Based on"), linked to the other robot's Robotheca page
  when it has one (matched by repository, never by name).
- Today: read by hand from the creator's notices
  (src/lib/robots/based-on.ts: "Includes" and "Based on", each
  component's licence read from **its own** repository), and other
  repositories an admin adds.
- Checker: "based_on[0].repository is required." "based_on[0].relation
  must be one of: variant, remix, includes."
- Form: when GitHub says the repository is a fork, the original's
  address is offered ("GitHub says this is a fork of …: is your robot
  based on it?"); nothing otherwise.
- `relation` is optional: absent means the creator did not say, and the
  page says "Based on" without more.
- Unchanged: the original's licence is never taken from this field. It
  is read from the original's own files, and a remix whose licence does
  not fit the original's is a person's decision, as today.

### Group 11: version and changelog

**`version`**: the robot's own version, as the creator writes it, at
most 40 characters. **`version_date`**: the day of that version,
YYYY-MM-DD. **`files.changelog`**: a path in the repository to the
changelog.

- Example:
  ```yaml
  version: "2.1"
  version_date: 2026-10-30
  files:
    changelog: CHANGELOG.md
  ```
- Card: back ("Version 2.1, 30 October 2026"); the changelog link on
  the passport.
- Today: the pinned commit and its date ("Read from the repository at
  commit …"); no version in words.
- Checker: "version must be at most 40 characters (it has 52)."
  "version_date must be a real date written YYYY-MM-DD, like
  2026-09-01." The path message for `files.changelog`.
- Form: `files.changelog` prefilled when the repository has a CHANGELOG
  file at its root; `version` offered from the newest release tag when
  the repository has releases, to confirm.
- A changelog is pointed to, not copied into the file (paths, not
  copies).

## 5. A whole 1.1 file, and the short one

The short file is unchanged, apart from the first line:

```yaml
# yaml-language-server: $schema=https://robotheca.org/robotheca-yaml/schema.json
format_version: "1.1"
name: Desk Arm 01
summary: A 6-axis desk arm you print and assemble yourself.
category: arm
difficulty: intermediate
license: { hardware: CERN-OHL-S-2.0, software: Apache-2.0 }
source: { repository: "https://github.com/example/desk-arm-01" }
```

A full one (the fictional example the spec already uses; with your OK it
becomes spec/examples/desk-arm-01.robotheca.yaml for 1.1):

```yaml
# yaml-language-server: $schema=https://robotheca.org/robotheca-yaml/schema.json
format_version: "1.1"
name: Desk Arm 01
summary: A 6-axis desk arm you print and assemble yourself.
description: |
  A desk arm with six joints, printed in PLA.
  It learns a task from about fifty demonstrations with LeRobot.
language: en
translations:
  fr:
    summary: Un bras de bureau à six axes, à imprimer et assembler.
category: arm
difficulty: intermediate
status: tested
version: "2.1"
version_date: 2026-10-30
license: { hardware: CERN-OHL-S-2.0, software: Apache-2.0 }
source: { repository: "https://github.com/example/desk-arm-01" }
authors:
  - name: Ada Example
    github: ada-example
countries: ["FR"]
based_on:
  - name: Desk Arm 00
    repository: https://github.com/example/desk-arm-00
    relation: variant
estimated_cost: { amount: 245, currency: EUR }
kits:
  - seller: Example Robotics
    url: https://example.com/shop/desk-arm-01
    price: { amount: 249, currency: EUR }
build_time_hours: 6
print_time_hours: 34
print_filament_g: 850
print_bed_mm: { x: 220, y: 220 }
materials: ["PLA", "TPU"]
tools: ["3D printer", "Soldering iron"]
skills: ["Soldering", "Python"]
capabilities:
  - Picks up and places objects up to 200 g
  - Learns a task from demonstrations (LeRobot)
safety_notes:
  - The gripper can pinch fingers. Keep hands clear while it moves.
specs:
  dof: 6
  reach_mm: 380
  weight_kg: 1.4
  payload_kg: 0.2
  actuators: "6 × Feetech STS3215"
  compute: "Raspberry Pi 5, 8 GB"
  sensors: "2 USB cameras"
  power: "12 V 5 A supply"
software:
  framework: lerobot
  stack: ["LeRobot", "PyTorch"]
  install:
    - git clone https://github.com/example/desk-arm-01
    - pip install -e desk-arm-01
  install_doc: docs/install.md
media:
  hero: docs/images/arm-front.jpg
  hero_alt: A white six-joint arm on a desk, gripper open.
  video: https://www.youtube.com/watch?v=EXAMPLE
files:
  urdf: urdf/arm.urdf
  parts_3d: stl/
  bom: BOM.md
  changelog: CHANGELOG.md
```

Every value above is invented for a fictional robot and marked as such
in the example file, as today's example is.

## 6. The editor line and the schema's address

- **The line**, the file's first, a YAML comment that the file's
  readers ignore:
  `# yaml-language-server: $schema=https://robotheca.org/robotheca-yaml/schema.json`
- **Never a `$schema:` key.** A file that has one gets a message of its
  own: "$schema is not a field of robotheca.yaml. For editors, write
  this comment on the first line instead: # yaml-language-server:
  $schema=https://robotheca.org/robotheca-yaml/schema.json".
- **Two addresses, both stable:**
  1. `https://robotheca.org/robotheca-yaml/schema.json` (new): **the
     one in the editor line and for SchemaStore.** It reads the file's
     `format_version` and applies that version's rules (0.1, 1.0, 1.1,
     and each later one). A creator who moves from 1.1 to 1.2 changes
     one line (`format_version`) and never the comment. SchemaStore
     matches a file by its name and cannot know its version, so it
     needs exactly this.
  2. `https://robotheca.org/robotheca-yaml/1.1/robotheca.schema.json`
     (new): the 1.1 rules alone, never changed after release, for tools
     that pin a version.
- The two addresses that exist stay as they are, forever:
  `…/robotheca-yaml/robot.schema.json` (0.1) and
  `…/robotheca-yaml/robotheca.schema.json` (1.0).
- **SchemaStore**: one entry for files named `robotheca.yaml`, pointing
  to the first address. Not for `robot.yaml`: Robocorp's files have that
  name too and follow another format, and editors would mark them wrong. Your yes is given
  for once 1.1 is released; the lead reads SchemaStore's own rules for
  new entries first, and the entry goes in as a pull request you see
  before it is sent (anything public).
- **To check before release** (I may not read outside sites from this
  session): which JSON Schema versions the YAML editor extension reads.
  Our schemas say "2020-12". If the extension reads only the older
  "draft-07", the first address is written in draft-07 (it needs nothing
  newer), and the per-version files stay as they are.

## 7. The checker in 1.1

- `format_version: "1.1"` is accepted; "0.1" and "1.0" files are
  checked exactly as today (their schemas are not touched; a test proves
  every example and every fixture file still gives the same result).
- **New messages** (the others exist): too many lines in a list; not
  plain Markdown; not a language code; not a country code; a command
  that is not one line; a picture's file type; the unit in the message
  for the defined `specs` keys; the `$schema` key.
- **Notes, new**: lines that inform without making the file invalid
  ("Valid, with 1 note"). Three to start: the install command that
  pipes a download into a shell; a `kits` entry on a robot whose
  licences Robotheca reads as non-commercial ("Robotheca will not show
  this kit: …"); `media.hero` pointing to a file the repository does not
  have (when the checker knows the repository). The checker already
  shows such lines for the cost and Sim-ready; this gives them one
  shape.
- **Who wins when two sources disagree** (part of the spec's text for
  tools, and Robotheca's own rule):
  - The creator's file wins for what only the creator can state: the
    description, capabilities, specs, build facts, the hero photo
    choice, authors, countries, based_on, version.
  - Robotheca's reading wins, whatever the file says, for: the licences
    (the licence files), commercial use, whether a kit, a photo or an
    install command is shown, the score, Sim-ready, and a cost corrected
    by hand.
  - An accepted "Suggest a correction" still changes only cost, tools,
    level and time, as you decided.
- **The GitHub Action** (robotheca/validate-robot-yaml): its copy of
  the schemas and messages updated for 1.1. It must be published
  **before** 1.1 is announced: the version creators pin today (`@v1`)
  knows "0.1" and "1.0" only and would mark a "1.1" file as wrong.
  Publishing it is public: with your go, on the release day.
- **Robotheca's own files** (the robotheca.yaml the site writes for a
  robot whose creator has none, at /robots/<slug>/robotheca.yaml): they
  stay "1.0" at the release. Later, one of them says "1.1" only to
  carry something stated in the repository and read by rule (a
  CHANGELOG file's path, a hero photo a person chose). Never a
  capability, a safety note or a spec written by Robotheca in the
  creator's name.

## 8. The generator becomes a form

Today the generator returns a file as text, with empty lines to fill in
by hand. Proposed: **one page with boxes**, for signed-in visitors as
today, the repository read by the worker as today (its code never run,
no AI).

- **At the top, the seven required fields**, prefilled where the
  repository says (the name from the README's title or the repository's
  name, the summary from GitHub's description when it fits, the licences
  from the licence files only). Type and level are always the creator's
  choice, never prefilled.
- **Below, the eleven groups, each closed until opened** ("Specs",
  "The build", "Kit"…), with a line saying what was found ("Found in
  your repository: a URDF, a parts list, 4 pictures"). A creator who
  opens none gets the short file.
- **Every prefilled box says where its value comes from** ("from
  LICENSE", "from your README", "from your GitHub profile") and is
  marked "check it". An empty box stays empty: nothing is guessed, no
  example value is left in a box.
- **The checker runs as they type**: each message under its box, in the
  checker's own words (one source for the messages, so the form, the
  checker page and the Action never disagree).
- **At the bottom, the file**, updated live, with the editor line first:
  "Copy", "Download robotheca.yaml", and the two lines to add it to the
  repository. Nothing is published on Robotheca by this page, as today.
- Accessible as every form here: real labels, errors named by field,
  44 px targets, works at 360 px and without a mouse. The form works
  without JavaScript for the required fields (it posts and comes back
  with the file); the live preview needs JavaScript.
- The request is kept 7 days, as today (/privacy already says so). The
  form stores nothing new about the person: no /privacy change. If that
  turns out wrong while building, the lines come to you first.

## 9. What 1.1 does not do

- No field is required, removed or renamed.
- No licence rule changes; no new label ("Ready to build" and the score
  keep their rules; whether 1.1 fields ever count in the score is a
  later question, yours).
- No player from another site, no picture from another site.
- Nothing written by AI into a creator's file or in a creator's name.
- No hazard checklist, no supply voltage or battery life as defined
  keys, no per-language description yet: left for a later 1.x if
  creators ask.

## 10. Effort and order, after the press week (the first count; section 16 replaces its order and dates)

Nothing below starts before your OK and the press week. Each step ends
"Ready for the check". **Until the release day, one switch keeps 1.1 out
of sight**: the checker and the site can already read a "1.1" file, but
the guide, the spec page and the form keep saying "1.0", so no creator
is told to write "1.1" before the Action can check it. The release day
turns the switch on together with the Action.

| Step | What | Days |
|---|---|---|
| 0 | For the lead: read-only counts on the live data (which simulation file kinds exist in the stored file lists; how many robots state each of the 13 spec keys today). They settle group 6 | lead, ½ |
| 1 | The standard: spec/robotheca-yaml-v1.1.md, the 1.1 schema, the schema that picks by version, the types, the checker's new messages and notes, the examples; 0.1 and 1.0 proved unchanged | 2–2.5 |
| 2 | Reading 1.1 into the site: the mapping, one migration of new empty columns (named per track), the save and the re-read keeping them, the weekly update reading them | 1.5–2 |
| 3 | The robot page: the spec table in its fixed order (B13's part), and the new sections as components of my own (what it can do, the build, safety, made by, based on, version); the same facts handed to track C as one function for the card's back | 2–2.5 |
| 4 | The guide, the spec page and the checker page for 1.1; the checker's notes | 1 |
| 5 | The generator's form | 3–4 |
| 6 | Release day: the Action updated and published (your go), the editor line on the guide, the adoption drafts in docs/adoption/ updated to 1.1 (nothing sent), the SchemaStore entry drafted for you | 1 |
| | **In all** | **11–13** |

The migration is new empty columns only; the lead runs it after a
backup. No live robot's file is rewritten by 1.1.

**Tests**, written with each step:

- Schemas: every 0.1 and 1.0 example and fixture file gives exactly the
  result it gives today; the full 1.1 example is valid; the short 1.1
  file is valid; each new field in a "1.0" file gives the "came in
  version 1.1" line.
- One test per new message, with the wrong value and the exact words;
  the unit messages for each of the 13 spec keys.
- Safety: a description with HTML, a script tag or a picture; an
  install line with a line break; paths with ".."; web addresses that
  are not http(s); a `__proto__` key in `translations`; the 64 KB limit
  with a full file.
- The schema that picks by version: one file of each version, and a
  file with an unknown version.
- The types, the schema and the guide's field list kept in step by the
  test that exists (schema-sync), extended to 1.1.
- Reading: a 1.1 file saved through the real save path fills the new
  columns; a re-read keeps them; a kit is not shown under a
  non-commercial licence; an install command is not shown before its
  review; a photo is not shown when its licence does not allow it.
- Browser tests: the form at 360 px and with the keyboard only, each
  group, the live messages, the file produced checked by the checker;
  the robot page's new sections on a test robot saved from a 1.1 file,
  at 390 px with long values, with an accessibility scan.
- The Action's own test run on the three example files.

## 11. What I could not check from this session

- The editor extension's supported schema versions and SchemaStore's
  rules for new entries (outside sites: the lead reads them before
  step 6; section 6 says what changes if the answer is the older one).
- How many live robots would fill each field (a read of the live
  database: step 0, the lead, read-only, with your go). I have put no
  number in this proposal for that reason.
- Your mock-ups of the card's back: the "Card" lines follow the briefs'
  words. Track C and I agree the back's contents once you OK the
  fields.

## 12. Questions for you (answered on 11 November: section 14)

1. **The field list (section 4): yes as proposed, or which to change or
   drop?** _Recommended: yes_ (the three simulation file fields decided
   by the lead's count, step 0). If you want it smaller, the ones I would
   drop first are `software.stack` (close to `software.framework`),
   `version_date` and `skills` (close to the level and `tools`).
2. **My three additions:** `language`, `country`, `media.hero_alt`.
   _Recommended: yes to all three_ (the first makes translations
   meaningful, the second is how a creator corrects the origin, the
   third is for blind readers).
3. **The spec keys (group 2):** the thirteen keys, with numbers checked
   as numbers in 1.1 files (a file that writes `weight_kg: "1.4 kg"` is
   told to write `1.4`). _Recommended: yes_: without it, nothing can be
   compared or filtered.
4. **Kits:** a list (up to 5), shown only when commercial use is
   allowed, and a price the creator writes in their own file shown "as
   the creator lists it". _Recommended: yes._ The alternative for the
   price: never from the file, only in your own words as today.
5. **Safety notes:** the line shown with them ("Safety notes from the
   creator. Robotheca has not checked them, and the list may not be
   complete."), and nothing at all when a file has none. These are
   public words about safety: _recommended: yes to both, and the line
   shown to the lawyer with the other texts before 1.1 is announced._
6. **The demo video as a link, never a player in the page.**
   _Recommended: yes_ (a player would need a /privacy change).
7. **`country`: one country only**, left out by a project made in
   several. _Recommended: yes._
8. **The editor line's address:** `…/robotheca-yaml/schema.json` (one
   address for every version), with `…/robotheca-yaml/1.1/…` beside it.
   _Recommended: yes._
9. **The creator's texts:** the spec gets one sentence saying the texts
   in the file (name, summary, description, capabilities, safety notes)
   are written to be shown by tools that read it, with the robot's name
   and a link to its repository. It is close to a licence statement:
   _recommended: yes in principle, the exact sentence shown to you (and
   the lawyer) with the spec's draft in step 1._
10. **The order and the days (section 10): yes, or what first?**
    _Recommended: as listed; step 5 (the form) can move before step 3
    if creators' adoption matters more to you than the page's new
    sections._

## 13. Two options you asked for (added 2026-11-11)

**Option A: decided, yes (11 November), with its licence rule. Option B:
not decided; the lead counts first.** Option A's days are in the
calendar of section 16.

### Option A: one repository holding several robots, each in its own folder

**Why:** the robots you named (Bolt, Solo-12, TriFingerEdu) share the
Open Dynamic Robot Initiative's repository, where docs/batches/LATER.md
counts 19 designs under `mechanics/`; and Seeed's reBot repository holds
two arms (`hardware/reBot_B601_DM` and `hardware/reBot_B601_RS`). Today
Robotheca knows one robot per repository: the import refuses a second
one, and the file is read at the repository's root only.

**In the standard (small):**

- One new optional field, **`source.path`**: the robot's own folder
  inside the repository, written as a path that ends with `/`.
  ```yaml
  source:
    repository: https://github.com/example/two-arms
    path: hardware/arm_b/
  ```
- Where the file sits: at the root, as today; or, in a repository that
  holds several robots, **one robotheca.yaml in each robot's folder**.
  Tools look for files named robotheca.yaml at most three folders deep,
  and read at most 20 in one repository.
- Each file is a whole robotheca.yaml of its own, with its own name,
  summary, type, level and licences. The file's shape does not change,
  so every 1.0 and 1.1 file stays valid.
- Every path in `files.*` stays written from the repository's root, in
  every file (one way to read a path, the one 1.0 has).
- A robot is then named by its repository **and** its folder.
- Checker: "source.path must be a path inside the repository, like
  docs/build.md (no "..", no leading "/")." New: "source.path must be a
  folder: end it with /." And a note when a file sits in a folder and
  has no `source.path`.
- Form: when the repository reading finds several robot folders, the
  first question is "This repository holds several robots: which folder
  is this one?"
- The GitHub Action already takes a `path`; its page gets the three
  lines that check several files.
- Considered and left out: one root file listing several robots. Its top
  level would no longer be one robot, which breaks every tool written
  for 1.0.

**On Robotheca (the larger part):** the site names a robot by its
repository in many places. Each must learn "repository and folder":

| Part | Days |
|---|---|
| The robot's folder stored (one new empty column and its migration; a robot's identity becomes repository plus folder); the import lets a second robot in from the same repository when a folder is given | 1 |
| The repository reading for one folder: its files, parts list, guide, photos and models from that folder, with what the whole repository shares (the README, the root licence) | 1.5–2 |
| The lists kept by hand that match a robot by its repository (17 files in src/lib today: cost corrections, photo choices and their licences, kits, "based on", team credits, held 3D views and others), and the jobs that go repository by repository (the weekly look, the re-read, the scout's "already on Robotheca", the generator): each one checked and, where two robots would share an entry, keyed by folder too | 1–1.5 |
| The robot page: the folder in "Made by … at commit …", the file browser opening on the robot's folder, a row "Also in this repository" | 0.5 |
| Tests: two robots from one test repository through the real import and save; the hand lists; the weekly look; the page | 1 |
| **In all** | **5–6** |

With the standard's part (½ day, inside step 1 of section 10).

- **It does not need 1.1 to start.** A page Robotheca writes itself
  (reBot B601-RS, the ODRI robots) needs only the site's part: the
  folder comes from the batch file. The standard's field matters when a
  creator adds their own files. So this can be built before 1.1's other
  steps if the B601-RS page should not wait.
- **The licence rule that comes with it (your yes, 11 November):** a
  robot that lives in a folder takes **its folder's own licence file
  when there is one, else the root's; when both exist and say different
  things, a person decides** (the robot waits for that person, as an
  unclear licence does today; neither file is picked by a script).
  A robot at the repository's root keeps today's rule (no root licence:
  none; folder licences as notes). Built with the site's part, after
  the press week; nothing reads licences differently before then. For
  the two cases you named it changes nothing: reBot's only licence file
  and ODRI's are at the root (LATER.md, read at the commits written
  there).
- The lead's dry run on each new page stays as for every import (each
  pick read, the model's folder checked to be the robot itself).

### Option B: a type for a wheeled biped such as Upkie

**Today:** nine types (arm, rover shown as "Wheeled", humanoid,
quadruped, hexapod, drone, self-driving 1:10, home, other). Upkie's
batch card says "other". A biped on feet with no upper body (ODRI's
Bolt, the Dagor remix) has the same problem: it is not a humanoid.

Three ways, with what each means:

1. **`biped`, shown as "Biped"**: two legs, on feet or on wheels, no
   upper body. One word that takes Upkie, Bolt and Dagor. Upkie's own
   words ("wheeled biped") fit it. The widest of the three.
2. **`wheeled_biped`, shown as "Wheeled biped"**: exactly Upkie's kind.
   Precise, but a type for very few robots, and Bolt stays in "Other".
3. **No new type; a second, optional field** saying how the robot moves
   (wheels, legs, wheels on legs, tracks, propellers, fixed). More
   exact for every robot, but a larger change: a new field, a new
   filter, and every robot's value chosen by a person.

For the standard, 1 and 2 are the same kind of change as "hexapod" (4
November) and "end_of_life" (1.0): one more allowed value, usable only
in files that say "1.1"; a 1.0 file that writes it is told which version
it came in.

**Effort for 1 or 2: about 1 to 1.5 days.** "Hexapod" touched 33 files
(the two schemas' lists, the labels and plurals, the catalogue's filter
and its collection page, the type's small picture, the import card's
choices, the search words, the assistant's catalogue, tests) and one
migration that adds the value. Then each robot that moves to the new
type is a person's choice, robot by robot (a type is a judgement, never
set by a script), written on the live data by the lead after a backup.
Whether a biped "walks on legs" for the site's note about needing the
creator's own controller: yes for a biped on feet; for Upkie, a
question for whoever chooses its type.

**Effort for 3: about 3 to 4 days**, plus a value chosen for every
published robot.

## 14. Your answers of 11 November

| # | Question | Your answer | State |
|---|---|---|---|
| 1 | The field list | Yes as proposed; the three simulation file fields wait for the lead's count | Decided; group 6 open until the count |
| 2 | `language`, `countries`, `media.hero_alt` | Yes to all three; **countries is a list** of two-letter codes; the checker accepts XK | Decided; the field list is updated |
| 3 | The thirteen spec keys, numbers checked in 1.1 files | Yes | Decided |
| 4 | Kits | Yes: a list, shown only when commercial use is allowed, the creator's own price "as the creator lists it" with its date. **Each order link checked by a person before it shows and again when it changes; no Robotheca code on it** | Decided; both conditions written into group 4 |
| 5 | Safety notes | Yes in principle to the line, and nothing shown when a file has none; **the line goes to the lawyer before release** | Decided; the line open until the lawyer |
| 6 | The demo video as a link, never a player | Yes | Decided |
| 7 | Countries | A list (as 2) | Decided |
| 8 | The editor line's address | Yes: one address for every version, the per-version one beside it | Decided |
| 9 | The creator's-texts sentence | Yes in principle; **the exact words shown with the spec draft, for the lawyer** | Open until the draft and the lawyer |
| 10 | Order and days | As listed; **1.1 released, with the card's back, before the 1.0 launch in January**; what fits by mid-December | Section 16 |
| 11 | Classroom | (a): non-commercial robots stay in, with the neutral line, which goes to the lawyer | Decided; track C builds it; the line open until the lawyer |
| 12 | Option A, several robots in one repository | Yes, with `source.path` and one file per robot folder; **the licence rule: the folder's licence file when there is one, else the root's; both and different: a person decides** | Decided; section 16 says where |
| 13 | Option B, a type for Upkie | Not decided; the lead counts first | Open |

Three texts wait for the lawyer before the release: the safety line
(5), the creator's-texts sentence (9), the classroom line (11).

## 15. Your five questions

### 15.1 Values that YAML readers change

Measured today, with the reader Robotheca uses (YAML 1.2) and the same
library set to the older YAML 1.1 rules that many other tools still
follow:

| Written in the file | Robotheca reads | A YAML 1.1 reader reads |
|---|---|---|
| `language: no` | the text "no" (Norwegian) | **false** |
| `countries: [NO, SE]` | "NO", "SE" | **false**, "SE" |
| `translations: { no: … }` | the key "no" | the key **"false"** |
| `format_version: 1.1` | the number 1.1 | the number 1.1 |
| `format_version: 1.0` | the number **1** | the number 1 |
| `version: 2.10` | the number **2.1** | the number 2.1 |
| `version: "2.10"` | the text "2.10" | the text "2.10" |
| `version_date: 2026-10-30` | the text "2026-10-30" | **a date and time** |
| `yes`, `on`, `y`, `Off` | the texts as written | **true, true, true, false** |

So the same file can mean two things, depending on who reads it. What I
would write in 1.1, as checks the checker makes on a "1.1" file:

1. **`format_version` and `version` are always in quotes.** Today's
   checker already says so for the first ("format_version must be "0.1"
   or "1.0" (in quotes). This file says the number 1."). For `version`:
   "version must be in quotes: write "2.10". Without quotes, 2.10 is
   read as the number 2.1."
2. **A word that YAML 1.1 reads as yes or no is written in quotes
   wherever text is expected**: `no`, `yes`, `on`, `off`, `y`, `n`,
   `true`, `false`, in any capitals. It covers `language`, `countries`
   and the keys of `translations`, and every other text field. Message:
   "language: write "no" in quotes. Without quotes, other YAML readers
   read no as false." Where the standard expects true or false
   (`tested.on_hardware`), only `true` and `false` are accepted, as
   today.
3. **Dates are accepted with or without quotes**, as `tested.date` is in
   1.0 (a 1.0 file is never checked more strictly than today). The spec
   tells a tool that uses a YAML 1.1 reader to turn the date back into
   YYYY-MM-DD text. Robotheca's own writer and the form always write
   dates in quotes.
4. **The files Robotheca writes are the same for both readers**: the
   writer quotes every value of the table above.

Tests, each with the exact message:

- `language: no` refused, `language: "no"` valid (Norwegian);
  `countries: [NO]` refused, `countries: ["NO"]` valid (Norway);
  `translations: { no: … }` refused, `"no":` valid; the same for `yes`,
  `on`, `off`, `y`, `n` in small and capital letters.
- `format_version: 1.1` and `1.0` without quotes refused (the message
  that exists); `version: 2.10` refused; `version: "2.10"` valid and
  kept as "2.10", never 2.1; `version: 1.2.3` valid.
- `version_date: 2026-10-30` and `"2026-10-30"` both valid and equal;
  `2026-13-40` refused.
- Numbers written `012`, `1_000`, `1:30` in a number field: each
  refused or read as the plain number, the same way by both readers.
- **The guard**: every example file, every test fixture and every file
  Robotheca writes is read twice, as YAML 1.1 and as YAML 1.2, and must
  give the same data. This catches the next such word before a creator
  meets it.

### 15.2 Forks: which repository is trusted

**The repository Robotheca actually read, never the file.** That is
what the import does today: it drops the file's `source` and writes its
own from the repository it read (src/lib/import/draft.ts and
robot-yaml.ts). 1.1 keeps it and says it in the spec:

- `source.repository` is the creator's statement of the project's home.
  A tool that reads the file from a repository treats **that**
  repository as where the file's facts come from.
- When the two differ (a fork that copied the file), Robotheca does not
  list the fork as the robot. The import says: "This file says the
  robot's home is <address>. Robotheca lists a robot from its home. If
  yours is a different robot, write your own repository in
  source.repository and name the original in based_on." A repository
  that was renamed or moved is the same repository (GitHub redirects
  it), not a fork.
- The checker sees only the text and cannot know. The GitHub Action
  can: it adds a note when the file names another repository than the
  one it runs in.

**The RBT number, the seal and the score can never come from a file.**
They are not fields, and today's checker already refuses them ("rbt is
not a field of robotheca.yaml 1.0.", measured). 1.1 adds:

- A list of **reserved names** in the spec that will never become
  fields: `rbt`, `rbt_number`, `id`, `score`, `buildability`, `seal`,
  `verified`, `checked`, `ready_to_build`, `commercial_use`,
  `sim_ready`, `featured`, `rank`. Their own message: "rbt is given by
  Robotheca and cannot be set in a file."
- The rule for readers (15.3): a tool that ignores unknown fields must
  never take one of these from a file.
- Tests: each reserved name refused in every version; a file that
  carries them changes nothing on the page; the card's number, seal and
  score read only from Robotheca's own records.

### 15.3 Unknown fields: checking and reading

Today a file with an unknown field is refused (measured). I would keep
that for checkers, and write the difference between checking and
reading into the spec:

> **Checking.** A checker (Robotheca's checker and form, the GitHub
> Action, and Robotheca's import when it makes a page) refuses a file
> that has a field its stated version does not have. A misspelt field
> is caught, and no field sits in a file doing nothing.
>
> **Reading.** A tool that only shows or indexes files reads the fields
> it knows and ignores the others without failing, when the file says a
> newer 1.x than the tool knows. It says so ("written for 1.2; this tool
> reads 1.1"). It never guesses what an unknown field means, never shows
> it as checked, and never takes a reserved name from a file. A file of
> another main version (2.0) is not read as 1.x.

Robotheca itself stays a checker: it publishes pages, and it defines
each version, so it always knows the newest one.

### 15.4 The GitHub Action's version name

**Creators keep `@v1`; the Action's release that checks 1.1 is the next
`v1.x.0`, and it is never called "1.1".**

- The Action's version says how creators call it (its inputs), not which
  spec it checks. A new 1.x of the spec only adds optional fields, so no
  creator should have to edit their workflow for it: `@v1` moves to the
  new release, as it did on 4 November.
- The trap you name already exists: the tags recorded here are `v1` and
  **`v1.1.0`** (4 November, the "hexapod" release), which is not spec
  1.1. The lead confirms the repository's current tags; the 1.1 release
  takes the next free number (`v1.2.0`, or `v1.3.0` if the release that
  checks 1.0 took `v1.2.0`).
- To keep the two apart: the site and the README show only `@v1`, never
  the small numbers; the README gets a two-column table (Action release:
  robotheca.yaml versions it checks); each run's first line says what
  it checked ("robotheca.yaml 1.1; this Action checks 0.1, 1.0 and
  1.1"); release titles name the spec version in words ("Checks
  robotheca.yaml 1.1").
- `@v2` is kept for the day the Action itself changes in a way that
  breaks workflows, never for a spec version.

### 15.5 Lengths: centimetres and millimetres

**Keep them: size in centimetres, reach in millimetres.**

- `height_cm` and `reach_mm` are in 1.0's text and in files today (the
  seed's own: `height_cm: 42`, `reach_mm: 767`). Within 1.x a field is
  never renamed, so both stay whatever 1.1 chooses.
- One unit for all would mean a second key for the same fact
  (`height_mm` beside `height_cm`, or `reach_cm` beside `reach_mm`):
  two ways to say one thing, which is worse than two units.
- So the two new size keys follow height: **`width_cm`, `length_cm`**.
  The rule to write: "A robot's outer size (height, width, length) is in
  centimetres; a reach is in millimetres, as arm makers state it. The
  unit is always in the key's name."
- The page shows each as written with its unit and converts only to
  sort or compare. The checker's message names the unit ("specs.reach_mm
  must be a number, in millimetres: write 380, not "38 cm"").

## 16. The calendar: mid-December, and January

Counted in my working days. Not counted: the lead's check, merge and
deploy of each step (usually within a day), the lawyer's time, and
track C's days for the card's back.

**Assumed start: Monday 23 November**, the first Monday after the press
week (about 19 November). From there to Tuesday 15 December: **17
working days.** If the press week runs later, every date below moves by
the same number of days.

**Before the press week (this week and next), nothing of 1.1 built:**
B13's last two parts (the rankings page and related robots, 1.5 to 2
days); then **the 1.1 spec's draft as a document** in docs/proposals/
(1 day, spec/ untouched), with the exact words of the creator's-texts
sentence and the safety line, so they can go to the lawyer in November
and not in December.

**After it, in this order:**

| Order | What | Days | Done about |
|---|---|---|---|
| 1 | Several robots in one repository, the site's part (option A), with the licence rule for folders. First, because the reBot B601-RS page and the ODRI robots wait on it, and because it changes how a robot is named, which the next steps build on | 5–6 | 30 November |
| 2 | The standard: spec 1.1, the schemas and the address that picks by version, the checker's new messages, notes and quoting checks, `source.path`, reserved names, the examples; 0.1 and 1.0 proved unchanged (shorter than first counted: the draft is written before) | 2.5–3 | 3 December |
| 3 | A first version of the facts for the card's back, handed to track C (one function, from what the site holds today plus the new fields as they arrive), so the back is not waiting on me | ½ | 4 December |
| 4 | Reading 1.1 into the site: the new columns, origin as a list, the kit link's check by a person, the fork rule | 2–2.5 | 8 December |
| 5 | The robot page's spec table and new sections | 2–2.5 | 10 December |
| 6 | The guide, the spec page and the checker page for 1.1 | 1 | 11 December |
| 7 | Release day: the Action's `v1.x.0`, the switch on, the adoption drafts updated (nothing sent) | 1 | 14–15 December |
| | **To the release** | **14–16.5** | |
| 8 | The generator's form | 3–4 | after the release |
| 9 | The SchemaStore entry (drafted for you on release day; their own review time after) | ½ | after the release |

**What fits by mid-December:** 1.1 released (the spec, the checker, the
Action, the pages that read it), several robots in one repository, and
everything track C needs from me for the card's back. It fits in the 17
days at the low and middle of my estimates, with one or two days to
spare; at the top of them (16.5 days) there is no spare day. I will say
at each step whether the date still holds.

**What does not fit by mid-December:**

- **The generator's form** (3 to 4 days). Until it exists, the
  generator of today keeps proposing valid "1.0" files, and a creator
  adds the 1.1 fields by hand with the guide and the checker. It can be
  done before the January launch (the week of 16 December or the first
  week of January).
- **The SchemaStore listing**: the entry is ready on release day; when
  it appears depends on their review.
- **A type for Upkie** (option B, 1 to 1.5 days), if you choose one: not
  in the 17 days.

**What does not depend on me, and can move the release:**

- **The lawyer's answers** on the safety line and the creator's-texts
  sentence. If they are late: 1.1 is released with the `safety_notes`
  field accepted but its section on the page switched off, and the
  spec's sentence added when it comes back. Your choice on the day.
- **The lead's count** (step 0) for the three simulation file fields:
  needed before order 2 starts (about 30 November).
- **The card's back**: track C's days after the hand-over of 4
  December. Track C says whether the back is finished by 15 December.

**If the form matters more to you than several robots in one
repository:** swap them. Then the form is in by mid-December and option
A's site part follows it (done about 22 December, or in the first week
of January), and the B601-RS and ODRI pages wait until then.
