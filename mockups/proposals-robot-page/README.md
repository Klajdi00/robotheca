# The robot page's layout: proposals (track C, 2026-11-09)

The owner's look at LeKiwi's live page (2026-11-09): an empty space beside
the photo, and three buttons following the reader down an otherwise empty
right column. Three options, for the owner to choose from. Nothing here is
built on the track branch yet.

- Screenshots: `screenshots/<option>-desktop.jpg` (1440 px) and
  `<option>-phone.jpg` (390 px), both at scale 2, the top of the page
  (the header, the section bar, the guide and the start of the parts
  list). `0-today` is the page as it is with track A's "Before you build"
  card added (B12, d8ba7b8 on track/a-standard, merged into a scratch copy
  only).
- **Examples, not data.** The real page on a local copy of the site, with a
  made-up robot ("Test mobile arm 1": its parts, prices, shops at
  example.com, tools, times and guide are invented) and the mockups'
  AI-made placeholder photos (`../assets`: never shipped).
- On phones the three options are the same (the page is one column there):
  the three buttons right under the description, then the card, then the
  other facts. Today's phone page shows the card first and the buttons
  after the facts.

| # | Beside the photo (desktop) | Below the section bar (desktop) |
|---|---|---|
| 1 | The buttons under the description, then the card, then the other facts (buildability, parts) | Full width: no side column; related robots stay in "Similar robots" at the end |
| 2 | The buttons and the other facts beside the photo; the card under the photo, filling the left column | Full width, as in 1 |
| 3 | As in 1, without the other facts | A slim column beside the build guide only (buildability, parts, related robots), not following the reader; the parts list and everything after it full width |

In all three the buttons stop following the reader. The options, their
trade-offs and my recommendation are in docs/tracks/c-site.md (Status,
2026-11-09).
