// Lighthouse CI: the Phase 3 "done when" scores, checked on every push.
// Mobile (Lighthouse's default, the stricter one) and desktop; the median of
// 3 runs per page must reach the thresholds.
// Usage: LIGHTHOUSE_FORM_FACTOR=desktop npx @lhci/cli autorun --config=lighthouserc.cjs
// (Not LHCI_*: Lighthouse CI reads every LHCI_ variable as an option of every
// command.)

const desktop = process.env.LIGHTHOUSE_FORM_FACTOR === "desktop";

module.exports = {
  ci: {
    collect: {
      startServerCommand: "npm run start",
      startServerReadyPattern: "Ready in",
      url: [
        "http://localhost:3100/",
        "http://localhost:3100/explore",
        "http://localhost:3100/explore/robot-arms",
        "http://localhost:3100/robots/lekiwi",
        "http://localhost:3100/robots/rebot-devarm-b601-dm",
        "http://localhost:3100/robots/open-duck-mini-v2",
        "http://localhost:3100/robots/so-101/try",
        "http://localhost:3100/parts",
        "http://localhost:3100/import",
        "http://localhost:3100/privacy",
        // Not /login or /account: they are noindex on purpose, which the SEO
        // score counts as a failure.
      ],
      numberOfRuns: 3,
      settings: {
        ...(desktop && { preset: "desktop" }),
        onlyCategories: [
          "performance",
          "accessibility",
          "seo",
          "best-practices",
        ],
        chromeFlags: "--headless=new --no-sandbox",
      },
    },
    assert: {
      assertions: {
        "categories:performance": [
          "error",
          { minScore: 0.9, aggregationMethod: "median-run" },
        ],
        "categories:accessibility": [
          "error",
          { minScore: 0.95, aggregationMethod: "median-run" },
        ],
        "categories:seo": [
          "error",
          { minScore: 0.9, aggregationMethod: "median-run" },
        ],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: `.lighthouseci/${desktop ? "desktop" : "mobile"}`,
    },
  },
};
