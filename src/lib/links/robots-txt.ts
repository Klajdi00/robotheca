// A site's robots.txt, read the way RFC 9309 says (item 22.16c): the group
// that names our agent, else "*"; the longest matching rule wins, Allow on
// a tie; "*" and "$" in paths. The /bot page promises more: a site that
// disallows AI crawlers anywhere at its root is never asked either.

export const AGENT_TOKEN = "robothecabot";

/** Crawlers that collect for AI: a site that turns them all away is never asked. */
export const AI_CRAWLERS = [
  "gptbot",
  "chatgpt-user",
  "claudebot",
  "claude-web",
  "anthropic-ai",
  "ccbot",
  "google-extended",
  "perplexitybot",
  "bytespider",
  "applebot-extended",
  "cohere-ai",
  "meta-externalagent",
];

interface Rule {
  allow: boolean;
  path: string;
}

interface Group {
  agents: string[];
  rules: Rule[];
  /** Crawl-delay, in seconds (not in RFC 9309, but asked by sites). */
  crawlDelay?: number;
}

export interface RobotsTxt {
  groups: Group[];
}

export function parseRobotsTxt(text: string): RobotsTxt {
  const groups: Group[] = [];
  let current: Group | null = null;
  let lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else if (key === "allow" || key === "disallow") {
      lastWasAgent = false;
      if (!current) continue;
      // An empty Disallow allows everything: no rule.
      if (value === "") continue;
      current.rules.push({ allow: key === "allow", path: value });
    } else if (key === "crawl-delay") {
      lastWasAgent = false;
      const seconds = Number(value);
      if (current && Number.isFinite(seconds) && seconds > 0) {
        current.crawlDelay = Math.max(current.crawlDelay ?? 0, seconds);
      }
    } else {
      lastWasAgent = false;
    }
  }
  return { groups };
}

function maxDelay(groups: Group[]): number | undefined {
  const delays = groups.flatMap((g) => (g.crawlDelay ? [g.crawlDelay] : []));
  return delays.length > 0 ? Math.max(...delays) : undefined;
}

/** The seconds the site asks between two requests from us, if it asks. */
export function crawlDelay(
  robots: RobotsTxt,
  agent = AGENT_TOKEN,
): number | undefined {
  return groupFor(robots, agent)?.crawlDelay;
}

function groupFor(robots: RobotsTxt, agent: string): Group | null {
  const named = robots.groups.filter((g) =>
    g.agents.some((a) => a !== "*" && agent.includes(a)),
  );
  if (named.length > 0) {
    return {
      agents: [agent],
      rules: named.flatMap((g) => g.rules),
      crawlDelay: maxDelay(named),
    };
  }
  const any = robots.groups.filter((g) => g.agents.includes("*"));
  return any.length > 0
    ? {
        agents: ["*"],
        rules: any.flatMap((g) => g.rules),
        crawlDelay: maxDelay(any),
      }
    : null;
}

function ruleMatches(rule: string, path: string): boolean {
  const anchored = rule.endsWith("$");
  const pattern = (anchored ? rule.slice(0, -1) : rule)
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${pattern}${anchored ? "$" : ""}`).test(path);
}

/** Whether the agent may request this path (with its query string). */
export function allowed(
  robots: RobotsTxt,
  path: string,
  agent = AGENT_TOKEN,
): boolean {
  const group = groupFor(robots, agent);
  if (!group) return true;
  let best: Rule | null = null;
  for (const rule of group.rules) {
    if (!ruleMatches(rule.path, path)) continue;
    if (
      !best ||
      rule.path.length > best.path.length ||
      (rule.path.length === best.path.length && rule.allow)
    ) {
      best = rule;
    }
  }
  return best ? best.allow : true;
}

/** The site turns AI crawlers away from its home page (the /bot promise). */
export function blocksAiCrawlers(robots: RobotsTxt): boolean {
  return AI_CRAWLERS.some((bot) =>
    robots.groups.some(
      (g) => g.agents.includes(bot) && !allowed(robots, "/", bot),
    ),
  );
}
