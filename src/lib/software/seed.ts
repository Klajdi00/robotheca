import type {
  SoftwareCategory,
  SoftwareDifficulty,
  SoftwareKind,
  SoftwarePlatform,
  SoftwareRole,
  SoftwareType,
} from "@/generated/prisma/client";
import {
  CATEGORY_NAMES,
  DIFFICULTY_NAMES,
  KIND_NAMES,
  PLATFORM_NAMES,
  ROLE_NAMES,
  TYPE_NAMES,
} from "./names";

// The software catalogue's seed (Phase 10, step 1): seed/software.json, a
// reviewed list made from docs/software/first-import.md, loaded as drafts by
// `npm run software:seed` (./load.ts). It holds only what the list states:
// name, repository, category, type, role, aliases, and the survey's license
// and status, kept for the admin's comparison; since 2026-10-16 (the
// flagship wave) also the kind, the difficulty, the organisation, a country
// with the page it was checked on, and an AI model's weights license with
// its source, all from a reviewed research note. Code licenses, maintenance
// and summaries are read from the source by later steps.
// Pure functions: no database, no network.

/** The license and status as the survey or the first-import list gave them. */
export interface SeedSurvey {
  /** In the list's words, not an SPDX expression. */
  license: string;
  /** Where it comes from, with its date: "survey, 2026-10-07". */
  licenseFrom: string;
  status: string;
  statusFrom: string;
}

/** Set by an editor (Software.discontinued). */
export interface SeedDiscontinued {
  note: string;
  /** The announcement (https). */
  source: string;
  /** YYYY-MM-DD: when it ended. */
  date: string;
  /** YYYY-MM-DD: when Robotheca read the source. */
  readAt?: string;
}

/** Another repository of the same software (Software.relatedRepos). */
export interface SeedRelatedRepo {
  url: string;
  note: string;
}

export interface SoftwareSeedEntry {
  slug: string;
  name: string;
  originalName?: string;
  sourceUrl: string;
  platform: SoftwarePlatform;
  relatedRepos?: SeedRelatedRepo[];
  category: SoftwareCategory;
  type: SoftwareType;
  role?: SoftwareRole;
  /** Empty when the file gives none. */
  aliases: string[];
  survey: SeedSurvey;
  discontinued?: SeedDiscontinued;
  /** The successor's slug in the seed, or the new home (https). */
  movedTo?: string;
  /** The editorial note shown on the entry. */
  note?: string;
  /** Software or AI model; from the type when not given. */
  kind?: SoftwareKind;
  difficulty?: SoftwareDifficulty;
  /** The maker as it writes itself; never for an individual. */
  organisation?: string;
  /** ISO 3166-1 alpha-2, only with the page it was checked on. */
  country?: string;
  countrySource?: string;
  /** AI models: the weights license as read by hand, with where. */
  weightsLicense?: string;
  weightsSource?: string;
  /** Assets under their own license (AWSIM's are CC BY-NC). */
  assetsLicense?: string;
  /** Proprietary parts it needs (Software.closedParts). */
  closedParts?: SeedClosedPart[];
  /** An editor's reading of custom terms, always with its note. */
  commercialUseOverride?: "YES" | "NO" | "UNKNOWN";
  commercialUseNote?: string;
}

/** A proprietary part an entry needs, named (robot.yaml closed_parts). */
export interface SeedClosedPart {
  name: string;
  note: string;
}

export type SeedErrorCode =
  | "not_json"
  | "not_a_list"
  | "not_an_object"
  | "unknown_field"
  | "missing"
  | "wrong_type"
  | "bad_slug"
  | "duplicate_slug"
  | "bad_value"
  | "bad_url"
  | "platform_mismatch"
  | "duplicate_url"
  | "bad_alias"
  | "duplicate_alias"
  | "bad_date"
  | "unknown_successor";

export interface SeedError {
  code: SeedErrorCode;
  /** Position in the list, from 1 (as in the first-import list); null for the file. */
  entry: number | null;
  /** e.g. "survey.licenseFrom"; null for the whole entry or file. */
  field: string | null;
  message: string;
}

export type SeedResult =
  | { ok: true; entries: SoftwareSeedEntry[] }
  | { ok: false; errors: SeedError[] };

const ENTRY_FIELDS = [
  "slug",
  "name",
  "originalName",
  "sourceUrl",
  "platform",
  "relatedRepos",
  "category",
  "type",
  "role",
  "aliases",
  "survey",
  "discontinued",
  "movedTo",
  "note",
  "kind",
  "difficulty",
  "organisation",
  "country",
  "countrySource",
  "weightsLicense",
  "weightsSource",
  "assetsLicense",
  "closedParts",
  "commercialUseOverride",
  "commercialUseNote",
];
const CLOSED_PART_FIELDS = ["name", "note"];
const COMMERCIAL_USE = { YES: "Yes", NO: "No", UNKNOWN: "Unknown" } as const;
const SURVEY_FIELDS = ["license", "licenseFrom", "status", "statusFrom"];
const DISCONTINUED_FIELDS = ["note", "source", "date", "readAt"];
const RELATED_FIELDS = ["url", "note"];

// Like robot slugs (src/lib/robots/from-yaml.ts): "ros-2", "arduino-esp32".
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG_CHARS = 80;
const MAX_ALIAS_CHARS = 100;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATE_IN_TEXT = /\b\d{4}-\d{2}-\d{2}\b/;
const LOOKS_LIKE_URL = /^[a-z][a-z0-9+.-]*:/i;
const COUNTRY = /^[A-Z]{2}$/;
// owner/repo, or a group path on GitLab; no trailing slash.
const REPO_PATH = /^\/[^/]+\/[^/]+(?:\/[^/]+)*$/;

// The platforms Robotheca knows by their host; any other host is OTHER.
const PLATFORM_HOSTS: Record<string, SoftwarePlatform> = {
  "github.com": "GITHUB",
  "gitee.com": "GITEE",
  "gitlab.com": "GITLAB",
  "atomgit.com": "ATOMGIT",
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** An https address without credentials or a port; null otherwise. */
function httpsUrl(text: string): URL | null {
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) {
    return null;
  }
  return url;
}

/**
 * A repository's address: https, no query or fragment, and on a known
 * platform its owner/repo path without ".git" or a trailing slash.
 */
function repositoryUrl(text: string): URL | null {
  const url = httpsUrl(text);
  if (!url || url.search || url.hash) return null;
  if (
    PLATFORM_HOSTS[url.hostname] &&
    (!REPO_PATH.test(url.pathname) || url.pathname.endsWith(".git"))
  ) {
    return null;
  }
  return url;
}

/** A real calendar date written YYYY-MM-DD. */
function isDate(text: string): boolean {
  const match = DATE.exec(text);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** The seed file's text, checked. */
export function parseSoftwareSeed(text: string): SeedResult {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (e) {
    return {
      ok: false,
      errors: [
        {
          code: "not_json",
          entry: null,
          field: null,
          message: `The seed is not valid JSON: ${(e as Error).message}`,
        },
      ],
    };
  }
  return checkSoftwareSeed(value);
}

/**
 * Checks a parsed seed: required fields, the schema's values, https
 * addresses on the stated platform, dates, unique slugs, repositories and
 * aliases (aliases compared without case), and successors that are entries
 * of the seed. Every error is listed, not only the first.
 */
export function checkSoftwareSeed(value: unknown): SeedResult {
  if (!Array.isArray(value)) {
    return {
      ok: false,
      errors: [
        {
          code: "not_a_list",
          entry: null,
          field: null,
          message: "The seed must be a list of entries.",
        },
      ],
    };
  }

  const errors: SeedError[] = [];
  const entries: SoftwareSeedEntry[] = [];
  const seen = {
    slugs: new Map<string, number>(),
    urls: new Map<string, number>(),
    aliases: new Map<string, number>(),
  };
  value.forEach((raw, i) => {
    const entry = checkEntry(raw, i + 1, errors, seen);
    if (entry) entries.push(entry);
  });

  // Successors, once every slug is known.
  entries.forEach((entry) => {
    const target = entry.movedTo;
    if (!target || LOOKS_LIKE_URL.test(target)) return;
    if (target === entry.slug || !seen.slugs.has(target)) {
      const n = seen.slugs.get(entry.slug) ?? null;
      errors.push({
        code: "unknown_successor",
        entry: n,
        field: "movedTo",
        message: `Entry ${n} (${entry.slug}), movedTo: "${target}" is not another entry's slug in the seed, nor an https address.`,
      });
    }
  });

  return errors.length > 0 ? { ok: false, errors } : { ok: true, entries };
}

function checkEntry(
  raw: unknown,
  n: number,
  errors: SeedError[],
  seen: {
    slugs: Map<string, number>;
    urls: Map<string, number>;
    aliases: Map<string, number>;
  },
): SoftwareSeedEntry | null {
  const before = errors.length;
  if (!isObject(raw)) {
    errors.push({
      code: "not_an_object",
      entry: n,
      field: null,
      message: `Entry ${n}: must be an object.`,
    });
    return null;
  }
  const label =
    typeof raw.slug === "string" && raw.slug
      ? `Entry ${n} (${raw.slug})`
      : `Entry ${n}`;
  const error = (code: SeedErrorCode, field: string | null, message: string) =>
    errors.push({
      code,
      entry: n,
      field,
      message: `${label}${field ? `, ${field}` : ""}: ${message}`,
    });

  const unknownFields = (
    object: Record<string, unknown>,
    known: string[],
    prefix = "",
  ) => {
    for (const key of Object.keys(object)) {
      if (!known.includes(key)) {
        error("unknown_field", `${prefix}${key}`, "is not a seed field.");
      }
    }
  };

  /** A text field: a string with something in it. */
  const text = (
    object: Record<string, unknown>,
    key: string,
    required: boolean,
    field = key,
  ): string | undefined => {
    const value = object[key];
    if (value === undefined || value === null) {
      if (required) error("missing", field, "is required.");
      return undefined;
    }
    if (typeof value !== "string") {
      error("wrong_type", field, "must be text.");
      return undefined;
    }
    if (value.trim() === "") {
      error("missing", field, "is empty.");
      return undefined;
    }
    return value;
  };

  /** One of the schema's values, named in ./names.ts. */
  const choice = <T extends string>(
    key: string,
    names: Record<T, string>,
    required: boolean,
  ): T | undefined => {
    const value = raw[key];
    if (value === undefined || value === null) {
      if (required) error("missing", key, "is required.");
      return undefined;
    }
    const allowed = Object.keys(names);
    if (typeof value !== "string" || !allowed.includes(value)) {
      error("bad_value", key, `must be one of ${allowed.join(", ")}.`);
      return undefined;
    }
    return value as T;
  };

  /** Each repository is listed once in the whole seed. */
  const uniqueUrl = (url: URL, field: string) => {
    const key = url.href.toLowerCase();
    const other = seen.urls.get(key);
    if (other !== undefined) {
      error("duplicate_url", field, `${url.href} is already entry ${other}'s.`);
    } else {
      seen.urls.set(key, n);
    }
  };

  unknownFields(raw, ENTRY_FIELDS);

  const slug = text(raw, "slug", true);
  if (slug !== undefined) {
    if (!SLUG.test(slug) || slug.length > MAX_SLUG_CHARS) {
      error(
        "bad_slug",
        "slug",
        `"${slug}" must be lower-case letters and digits joined by single hyphens, at most ${MAX_SLUG_CHARS} characters.`,
      );
    } else if (seen.slugs.has(slug)) {
      error(
        "duplicate_slug",
        "slug",
        `"${slug}" is already entry ${seen.slugs.get(slug)}'s.`,
      );
    } else {
      seen.slugs.set(slug, n);
    }
  }

  const name = text(raw, "name", true);
  const originalName = text(raw, "originalName", false);
  const note = text(raw, "note", false);
  const category = choice("category", CATEGORY_NAMES, true);
  const type = choice("type", TYPE_NAMES, true);
  const role = choice("role", ROLE_NAMES, false);
  const platform = choice("platform", PLATFORM_NAMES, true);

  const sourceUrl = text(raw, "sourceUrl", true);
  if (sourceUrl !== undefined) {
    const url = repositoryUrl(sourceUrl);
    if (!url) {
      error(
        "bad_url",
        "sourceUrl",
        `"${sourceUrl}" must be a repository's https address (owner/repo, no query, ".git" or trailing slash).`,
      );
    } else {
      const host = PLATFORM_HOSTS[url.hostname] ?? "OTHER";
      if (platform && host !== platform) {
        error(
          "platform_mismatch",
          "platform",
          `is ${platform} but the repository is on ${url.hostname} (${host}).`,
        );
      }
      uniqueUrl(url, "sourceUrl");
    }
  }

  let relatedRepos: SeedRelatedRepo[] | undefined;
  if (raw.relatedRepos !== undefined && raw.relatedRepos !== null) {
    if (!Array.isArray(raw.relatedRepos)) {
      error("wrong_type", "relatedRepos", "must be a list of { url, note }.");
    } else {
      const repos: SeedRelatedRepo[] = [];
      relatedRepos = repos;
      raw.relatedRepos.forEach((repo: unknown, i: number) => {
        const field = `relatedRepos[${i}]`;
        if (!isObject(repo)) {
          error("wrong_type", field, "must be { url, note }.");
          return;
        }
        unknownFields(repo, RELATED_FIELDS, `${field}.`);
        const url = text(repo, "url", true, `${field}.url`);
        const repoNote = text(repo, "note", true, `${field}.note`);
        const parsed = url !== undefined ? repositoryUrl(url) : null;
        if (url !== undefined && !parsed) {
          error(
            "bad_url",
            `${field}.url`,
            `"${url}" must be a repository's https address.`,
          );
        }
        if (parsed) uniqueUrl(parsed, `${field}.url`);
        if (url !== undefined && repoNote !== undefined) {
          repos.push({ url, note: repoNote });
        }
      });
    }
  }

  const aliases: string[] = [];
  if (raw.aliases !== undefined && raw.aliases !== null) {
    if (!Array.isArray(raw.aliases)) {
      error("wrong_type", "aliases", "must be a list of names.");
    } else {
      raw.aliases.forEach((alias: unknown, i: number) => {
        const field = `aliases[${i}]`;
        if (
          typeof alias !== "string" ||
          alias.trim() === "" ||
          alias !== alias.trim() ||
          alias.length > MAX_ALIAS_CHARS
        ) {
          error(
            "bad_alias",
            field,
            `must be a name without surrounding spaces, at most ${MAX_ALIAS_CHARS} characters (aliases are matched exactly).`,
          );
          return;
        }
        // One alias names one entry; "LeRobot" and "lerobot" are the same pip
        // package, so case is ignored here.
        const key = alias.toLowerCase();
        const other = seen.aliases.get(key);
        if (other !== undefined) {
          error(
            "duplicate_alias",
            field,
            `"${alias}" is already ${other === n ? "listed in this entry" : `entry ${other}'s`}.`,
          );
          return;
        }
        seen.aliases.set(key, n);
        aliases.push(alias);
      });
    }
  }

  let survey: SeedSurvey | undefined;
  if (raw.survey === undefined || raw.survey === null) {
    error(
      "missing",
      "survey",
      "is required (the survey's license and status).",
    );
  } else if (!isObject(raw.survey)) {
    error(
      "wrong_type",
      "survey",
      "must be { license, licenseFrom, status, statusFrom }.",
    );
  } else {
    const facts = raw.survey;
    unknownFields(facts, SURVEY_FIELDS, "survey.");
    const [license, licenseFrom, status, statusFrom] = SURVEY_FIELDS.map(
      (key) => text(facts, key, true, `survey.${key}`),
    );
    for (const [key, from] of [
      ["licenseFrom", licenseFrom],
      ["statusFrom", statusFrom],
    ] as const) {
      if (from !== undefined && !DATE_IN_TEXT.test(from)) {
        error(
          "bad_date",
          `survey.${key}`,
          `"${from}" must say when, as YYYY-MM-DD ("survey, 2026-10-07").`,
        );
      }
    }
    if (license && licenseFrom && status && statusFrom) {
      survey = { license, licenseFrom, status, statusFrom };
    }
  }

  let discontinued: SeedDiscontinued | undefined;
  if (raw.discontinued !== undefined && raw.discontinued !== null) {
    if (!isObject(raw.discontinued)) {
      error(
        "wrong_type",
        "discontinued",
        "must be { note, source, date, readAt? }.",
      );
    } else {
      const facts = raw.discontinued;
      unknownFields(facts, DISCONTINUED_FIELDS, "discontinued.");
      const why = text(facts, "note", true, "discontinued.note");
      const source = text(facts, "source", true, "discontinued.source");
      const date = text(facts, "date", true, "discontinued.date");
      const readAt = text(facts, "readAt", false, "discontinued.readAt");
      if (source !== undefined && !httpsUrl(source)) {
        error(
          "bad_url",
          "discontinued.source",
          `"${source}" must be an https address.`,
        );
      }
      for (const [key, value] of [
        ["date", date],
        ["readAt", readAt],
      ] as const) {
        if (value !== undefined && !isDate(value)) {
          error(
            "bad_date",
            `discontinued.${key}`,
            `"${value}" must be YYYY-MM-DD.`,
          );
        }
      }
      if (why && source && date) {
        discontinued = {
          note: why,
          source,
          date,
          ...(readAt ? { readAt } : {}),
        };
      }
    }
  }

  const kind = choice("kind", KIND_NAMES, false);
  const difficulty = choice("difficulty", DIFFICULTY_NAMES, false);
  const organisation = text(raw, "organisation", false);

  // A country only with the page it was checked on, and the other way round.
  const country = text(raw, "country", false);
  const countrySource = text(raw, "countrySource", false);
  if (country !== undefined && !COUNTRY.test(country)) {
    error(
      "bad_value",
      "country",
      `"${country}" must be an ISO 3166-1 alpha-2 code ("FR").`,
    );
  }
  if (countrySource !== undefined && !httpsUrl(countrySource)) {
    error(
      "bad_url",
      "countrySource",
      `"${countrySource}" must be an https address.`,
    );
  }
  if ((country === undefined) !== (countrySource === undefined)) {
    error(
      "missing",
      country === undefined ? "country" : "countrySource",
      "goes with countrySource: a country only with the page it was checked on.",
    );
  }

  // An AI model's weights license, with where it was read.
  const weightsLicense = text(raw, "weightsLicense", false);
  const weightsSource = text(raw, "weightsSource", false);
  if (weightsSource !== undefined && !httpsUrl(weightsSource)) {
    error(
      "bad_url",
      "weightsSource",
      `"${weightsSource}" must be an https address.`,
    );
  }
  if ((weightsLicense === undefined) !== (weightsSource === undefined)) {
    error(
      "missing",
      weightsLicense === undefined ? "weightsLicense" : "weightsSource",
      "goes with the other: a weights license only with where it was read.",
    );
  }
  const effectiveKind = kind ?? (type === "AI_MODEL" ? "AI_MODEL" : "SOFTWARE");
  if (weightsLicense !== undefined && effectiveKind !== "AI_MODEL") {
    error(
      "bad_value",
      "weightsLicense",
      "is for AI models only (kind AI_MODEL).",
    );
  }

  const assetsLicense = text(raw, "assetsLicense", false);

  let closedParts: SeedClosedPart[] | undefined;
  if (raw.closedParts !== undefined && raw.closedParts !== null) {
    if (!Array.isArray(raw.closedParts) || raw.closedParts.length === 0) {
      error("wrong_type", "closedParts", "must be a list of { name, note }.");
    } else {
      const parts: SeedClosedPart[] = [];
      closedParts = parts;
      raw.closedParts.forEach((part: unknown, i: number) => {
        const field = `closedParts[${i}]`;
        if (!isObject(part)) {
          error("wrong_type", field, "must be { name, note }.");
          return;
        }
        unknownFields(part, CLOSED_PART_FIELDS, `${field}.`);
        const partName = text(part, "name", true, `${field}.name`);
        const partNote = text(part, "note", true, `${field}.note`);
        if (partName && partNote)
          parts.push({ name: partName, note: partNote });
      });
    }
  }

  // An editor's override always says why.
  const commercialUseOverride = choice(
    "commercialUseOverride",
    COMMERCIAL_USE,
    false,
  );
  const commercialUseNote = text(raw, "commercialUseNote", false);
  const hasOverride =
    raw.commercialUseOverride !== undefined &&
    raw.commercialUseOverride !== null;
  if (hasOverride && commercialUseNote === undefined) {
    error(
      "missing",
      "commercialUseNote",
      "goes with commercialUseOverride: say why.",
    );
  }
  if (commercialUseNote !== undefined && !hasOverride) {
    error("missing", "commercialUseOverride", "goes with commercialUseNote.");
  }

  const movedTo = text(raw, "movedTo", false);
  if (
    movedTo !== undefined &&
    LOOKS_LIKE_URL.test(movedTo) &&
    !httpsUrl(movedTo)
  ) {
    error(
      "bad_url",
      "movedTo",
      `"${movedTo}" must be an entry's slug or an https address.`,
    );
  }

  if (
    errors.length > before ||
    !slug ||
    !name ||
    !sourceUrl ||
    !platform ||
    !category ||
    !type ||
    !survey
  ) {
    return null;
  }
  return {
    slug,
    name,
    ...(originalName ? { originalName } : {}),
    sourceUrl,
    platform,
    ...(relatedRepos ? { relatedRepos } : {}),
    category,
    type,
    ...(role ? { role } : {}),
    aliases,
    survey,
    ...(discontinued ? { discontinued } : {}),
    ...(movedTo ? { movedTo } : {}),
    ...(note ? { note } : {}),
    ...(kind ? { kind } : {}),
    ...(difficulty ? { difficulty } : {}),
    ...(organisation ? { organisation } : {}),
    ...(country && countrySource ? { country, countrySource } : {}),
    ...(weightsLicense && weightsSource
      ? { weightsLicense, weightsSource }
      : {}),
    ...(assetsLicense ? { assetsLicense } : {}),
    ...(closedParts ? { closedParts } : {}),
    ...(commercialUseOverride && commercialUseNote
      ? { commercialUseOverride, commercialUseNote }
      : {}),
  };
}
