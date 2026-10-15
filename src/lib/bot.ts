/**
 * How Robotheca's programs identify themselves to GitHub and to any site
 * they read: the /bot page shows it, and the letters to platforms promise
 * it (docs/outreach/). Every request Robotheca's server or scripts make
 * uses this; until 2026-10-15 the GitHub reader sent "robotheca-import".
 */
export const BOT_USER_AGENT = "RobothecaBot/1.0 (+https://robotheca.org/bot)";
