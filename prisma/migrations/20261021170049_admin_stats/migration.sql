-- CreateTable
CREATE TABLE "SignInDay" (
    "day" DATE NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "SignInDay_pkey" PRIMARY KEY ("day")
);

-- CreateTable
CREATE TABLE "VisitDay" (
    "day" DATE NOT NULL,
    "pageViews" INTEGER NOT NULL,
    "visitors" INTEGER NOT NULL,
    "pages" JSONB NOT NULL,
    "referrers" JSONB NOT NULL,
    "devices" JSONB NOT NULL,
    "countedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VisitDay_pkey" PRIMARY KEY ("day")
);
