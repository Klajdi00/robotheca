import type { ExploreTab } from "@/components/catalogue/explore-tabs";

// Robots, software and AI models, explained for beginners (the owner's
// words of 2026-10-17, polished): the home page's three cards, the line at
// the top of each Explore tab, and /start. One wording for all three.

export interface Example {
  name: string;
  /** A Robotheca page; shown as a link only while it is published. */
  slug: string;
  kind: "robot" | "software";
}

export interface KindExplainer {
  emoji: string;
  /** "The body", "The tools", "The brain". */
  role: string;
  title: string;
  /** In a sentence: "See the 71 AI models". */
  noun: string;
  /** One line: the top of the Explore tab and the home card. */
  line: string;
  /** The longer explanation on /start. */
  text: string;
  examples: Example[];
  /** An example in words, after the linked ones. */
  more?: string;
}

export const KIND_EXPLAINERS: Record<ExploreTab, KindExplainer> = {
  ROBOTS: {
    emoji: "🤖",
    role: "The body",
    title: "Robots",
    noun: "robots",
    line: "The machines you build: 3D-printed parts, motors and electronics.",
    text: "The physical machine you build: 3D-printed parts, motors and electronics, with the parts list, the files and the guide to put them together.",
    examples: [
      { name: "the SO-101 arm", slug: "so-101", kind: "robot" },
      {
        name: "the JPL Open Source Rover",
        slug: "jpl-open-source-rover",
        kind: "robot",
      },
    ],
  },
  SOFTWARE: {
    emoji: "💻",
    role: "The nervous system and the tools",
    title: "Software",
    noun: "software projects",
    line: "Programs you install to control a robot: move its motors, plan a path, map a room, simulate it.",
    text: "Programs written by people that you install to control a robot: drive its motors, plan a path, map a room, or try it all in a simulator before you build.",
    examples: [
      { name: "PX4", slug: "px4-autopilot", kind: "software" },
      { name: "MoveIt", slug: "moveit-2", kind: "software" },
      { name: "MuJoCo", slug: "mujoco", kind: "software" },
    ],
  },
  AI_MODEL: {
    emoji: "🧠",
    role: "The learned skills",
    title: "AI models",
    noun: "AI models",
    line: "Trained brains: nobody writes them line by line, they learn from thousands of examples. You download one and give it to your robot.",
    text: "A trained brain: nobody writes it line by line, it learns from thousands of examples. You download it and give it to your robot.",
    examples: [{ name: "OpenVLA", slug: "openvla", kind: "software" }],
    more: "show it a camera image, say “pick up the red cube”, and it decides the movements. Or a model that taught a robot dog to walk in simulation.",
  },
};

/** The order they are shown in. */
export const KIND_ORDER: ExploreTab[] = ["ROBOTS", "SOFTWARE", "AI_MODEL"];

/** The address of /start, the beginners' page ("Start here"). */
export const START_HREF = "/start";
