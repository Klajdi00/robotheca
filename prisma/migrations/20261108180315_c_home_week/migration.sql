-- Track C (one migration): the home page's weekly photos (the owner,
-- 2026-11-08): the week's stored pick, the admin's pins for a week and
-- the robots kept off the home photos. Robots by repository; no links
-- to other tables (src/lib/robots/home-week.ts).

-- CreateTable
CREATE TABLE "HomeWeek" (
    "week" INTEGER NOT NULL,
    "repos" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HomeWeek_pkey" PRIMARY KEY ("week")
);

-- CreateTable
CREATE TABLE "HomePin" (
    "week" INTEGER NOT NULL,
    "repo" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HomePin_pkey" PRIMARY KEY ("week","repo")
);

-- CreateTable
CREATE TABLE "HomeBlock" (
    "repo" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HomeBlock_pkey" PRIMARY KEY ("repo")
);

