import { expect, test } from "@playwright/test";

// /about (brief 3, item 1): the owner's text word for word, its headings as
// written, the five checks as a list, and links only on the owner's own
// words, as approved. Any change to the text fails here first.

const TEXT = [
  "About Robotheca",
  "Hi, I'm Klajdi, and I built Robotheca.",
  "AI and robotics have moved faster in the last few years than in the decades before. Robot arms that used to cost tens of thousands of euros now have open-source versions you can print at home for a few hundred, and AI models can teach them new tasks from a few dozen demonstrations. Building your own robot has never been more possible.",
  "But finding one you could actually build was still hard. The files were in one place, the parts list in another, the licence somewhere else, and the cost nowhere.",
  "So I built the place I was looking for: one page per robot, with everything you need to decide whether you can build it, and then to build it.",
  "What Robotheca checks",
  "The licence, read from the creator's own files, never guessed.",
  "The cost, from the parts list or the creator's own total, in your currency.",
  "A buildability score that says what's missing.",
  "The creator's credit on every page, with links to the original files.",
  "Corrections from builders, checked by a person before they go live.",
  "Software and AI models",
  "A robot is only as good as the software that moves it and the AI that teaches it. So Robotheca also lists the open-source software and AI models robots run on, such as ROS 2 and LeRobot. Each page says what it does, which robots on Robotheca use it, its licence and whether commercial use is allowed, and how to start using it. From a robot's page, you see the software it needs; from a software page, the robots that use it.",
  "What Robotheca isn't",
  "Robotheca doesn't sell robots, files or access, and it's free for everyone. It's an independent project. To pay for its servers, it will rely on clearly marked affiliate links to parts shops and on sponsors. It never charges builders.",
  "From everywhere",
  "Robots and software from Asia, the Americas and Europe sit side by side, judged by the same rules.",
  "robotheca.yaml",
  "An open standard (CC BY 4.0), so any creator can describe their robot in one file, and any site can read it.",
  "Robotheca has been mentioned in ROS News, Weekly Robotics, RoboActu and Robonews.",
  "Creators: if you want anything changed on your robot's page, or want it removed, write to me at contact@robotheca.org. I read every message.",
];

const LINKS: Array<[string, string]> = [
  ["ROS 2", "/software/ros-2"],
  ["LeRobot", "/software/lerobot"],
  ["clearly marked affiliate links", "/how-robotheca-earns"],
  ["robotheca.yaml", "/robotheca-yaml"],
  ["ROS News", "/press"],
  ["Weekly Robotics", "/press"],
  ["RoboActu", "/press"],
  ["Robonews", "/press"],
  ["contact@robotheca.org", "mailto:contact@robotheca.org"],
];

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

test("/about holds the owner's text, word for word", async ({ page }) => {
  await page.goto("/about");
  const main = page.getByRole("main");
  const blocks = (await main.locator("h1, h2, p, li").allTextContents()).map(
    squash,
  );
  expect(blocks).toEqual(TEXT);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "About Robotheca",
  );
  await expect(main.getByRole("list").getByRole("listitem")).toHaveCount(5);
});

test("/about links only the approved words", async ({ page }) => {
  await page.goto("/about");
  const links = page.getByRole("main").getByRole("link");
  const found = await links.evaluateAll((all) =>
    all.map((a) => [
      (a.textContent ?? "").trim(),
      a.getAttribute("href") ?? "",
    ]),
  );
  expect(found).toEqual(LINKS);
});

test("/press links to /about", async ({ page }) => {
  await page.goto("/press");
  await page
    .getByRole("link", { name: /About Robotheca, in its founder's words/ })
    .click();
  await expect(page).toHaveURL(/\/about$/);
});
