-- Where Robotheca was mentioned (the owner, 2026-11-06, item 4b): the
-- "Mentioned by" line and the /press page, added by an admin. The two
-- mentions the About page listed (each read on its own page, 2026-11-04)
-- come with it.

-- CreateTable
CREATE TABLE "Mention" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "name" TEXT NOT NULL,
    "person" BOOLEAN NOT NULL DEFAULT false,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "language" TEXT,
    "quote" TEXT,
    "quoteAllowedOn" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Mention_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Mention_url_key" ON "Mention"("url");

-- The About page's two mentions.
INSERT INTO "Mention" ("id", "date", "name", "title", "url", "language")
VALUES
  ('mention-weekly-robotics-383', '2026-11-02', 'Weekly Robotics',
   'Weekly Robotics #383', 'https://www.weeklyrobotics.com/weekly-robotics-383', NULL),
  ('mention-roboactu-2026-10-26', '2026-10-26', 'RoboActu',
   'Robotheca réunit 475 robots open source réellement constructibles',
   'https://www.roboactu.fr/robotheca-475-robots-open-source-constructibles/', 'French');
