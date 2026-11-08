import { cache } from "react";
import { db } from "@/lib/db";
import { storedSimCommands } from "./commands-save";

// The approved simulation commands for the robot pages (BUILD_PLAN 2b).
// No connection(): robot pages are ready copies (the lesson of 2026-10-28).
export const getApprovedSimCommands = cache(() =>
  storedSimCommands(db, "approved"),
);
