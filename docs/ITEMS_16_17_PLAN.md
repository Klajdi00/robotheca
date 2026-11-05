# Items 22.16 and 22.17: what needs the owner's yes (2026-11-05)

The owner's global rule: ask before changing a data format. Built without
any new data: **"Last checked"** on every robot page (0826b5a, not live
yet), from the daily reading of each repository on GitHub. The rest needs
something stored; each proposal says what, and its effort.

## 16b. "Report outdated info"

A link on each robot page, beside "Report this page", opening a short
form: what is outdated (a free line, 500 characters), optionally where
(cost, parts, licence, photo, files, guide, other) and an email for the
answer. It lands on /admin/reports in a list of its own, "Outdated info",
apart from the legal notices.

- **Storage**: a small table `Correction` (robot, where, text, optional
  email, signed-in user if any, status NEW/DONE, dates). Not a new kind of
  `Report`: those are Digital Services Act notices, with receipts and
  statements of reasons the law requires; an outdated price is not one.
- A person reads each one (CLAUDE.md: a person decides every report); no
  AI, no automatic change. Rate limit as the report form (per address and
  per day). Old ones removed after a year, as the privacy page will say
  (a sentence to add to /privacy: **a legal page, your yes needed**).
- Effort: about half a day with tests. It is also the first step of item
  12's "Suggest a correction" (Part B), which would reuse the table.

## 16c. The weekly link check

Every outside link a robot page shows (shop links in parts lists, the
creator's external links, guide links): once a week each, a HEAD request
(GET only if HEAD is refused), at most one request per site every 10
seconds, about 300 links an hour, robots.txt read first for each site and
obeyed (a site that blocks our agent, or AI crawlers, is never asked), the
agent named as /bot says (RobothecaBot/1.0). A link that fails twice in a
row (404, 410, or no answer) shows "may be broken" beside it, with the day
it was checked; nothing is ever removed or changed. A list on /admin.

- **Storage**: a table `LinkCheck` (address, site, last status, last
  checked, failures in a row). About 20,000 links today.
- Effort: 1.5 days with tests, a robots.txt reader included (none exists
  in the code yet: the robots.txt checks so far were done by hand).
- **To decide**: shops answer bots differently (some refuse every
  automated request): those count as "not checked", never "broken".

## 17. Sensor tags and a filter

Tags: lidar, RGB-D camera, stereo camera, IMU, force/torque. Read from
each robot's parts list (the part names: "RPLIDAR C1", "RealSense D405",
"ZED Mini", "BNO085", "6-axis force/torque sensor") and README, by a list
of names and patterns with tests (no AI); a tag found only in the README,
or by a loose pattern, is "Please check" until a person confirms it on
/admin. The filter on Explore: "Sensors" with the five tags.

- **Storage**: a column `sensors` on robots (each tag with "found in" and
  "confirmed"), or the existing `labels` list with "sensor:lidar". The
  column is cleaner; `labels` needs no migration but mixes editorial
  labels with facts.
- Effort: about 1 day (patterns and tests on the live parts lists, a dry
  run on all robots, read by a person, then the filter).

## Recommendation

Yes to the three tables or columns, in this order: 16b (half a day; the
/privacy sentence for your yes), 17 (1 day, dry run shown before anything
is stored), 16c (1.5 days, the first run's list shown before "may be
broken" appears anywhere). Nothing live without your go, as always.
