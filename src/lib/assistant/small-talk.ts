// Greetings, thanks and "what can you do?" (the owner, 2026-10-24): a fixed,
// friendly welcome in the person's language (Robotheca's five: English,
// French, Chinese, Japanese, Korean), with example questions for the page.
// No model is called, nothing is stored and no limit is used.

export type SmallTalkKind = "greeting" | "thanks" | "capabilities";
export type WelcomeLanguage = "en" | "fr" | "zh" | "ja" | "ko";

const PHRASES: Record<SmallTalkKind, Record<WelcomeLanguage, string[]>> = {
  greeting: {
    en: [
      "hi",
      "hello",
      "hey",
      "hiya",
      "yo",
      "howdy",
      "greetings",
      "good morning",
      "good afternoon",
      "good evening",
    ],
    fr: ["bonjour", "salut", "coucou", "bonsoir", "allo"],
    zh: ["你好", "您好", "嗨", "哈喽", "大家好", "早上好", "晚上好", "你好呀"],
    ja: [
      "こんにちは",
      "こんばんは",
      "おはよう",
      "おはようございます",
      "やあ",
      "はじめまして",
    ],
    ko: ["안녕하세요", "안녕", "반갑습니다", "반가워요", "안녕하십니까"],
  },
  thanks: {
    en: [
      "thanks",
      "thank you",
      "thx",
      "ty",
      "thanks a lot",
      "thank you so much",
      "thanks so much",
      "many thanks",
      "cheers",
      "ok thanks",
      "great thanks",
    ],
    fr: ["merci", "merci beaucoup", "merci bien", "super merci", "ok merci"],
    zh: ["谢谢", "多谢", "谢谢你", "谢谢您", "感谢"],
    ja: ["ありがとう", "ありがとうございます", "どうもありがとう", "どうも"],
    ko: ["감사합니다", "고마워요", "고마워", "감사해요", "고맙습니다"],
  },
  capabilities: {
    en: [
      "what can you do",
      "what do you do",
      "who are you",
      "what are you",
      "help",
      "how does this work",
      "what can i ask",
      "what can i ask you",
      "how can you help",
      "how can you help me",
    ],
    fr: [
      "que peux tu faire",
      "que sais tu faire",
      "tu peux faire quoi",
      "qui es tu",
      "aide",
      "que puis je demander",
      "comment ça marche",
      "à quoi sers tu",
    ],
    zh: [
      "你能做什么",
      "你会做什么",
      "你可以做什么",
      "你是谁",
      "帮助",
      "怎么用",
    ],
    ja: [
      "何ができますか",
      "何ができるの",
      "何ができる",
      "あなたは誰",
      "あなたは誰ですか",
      "ヘルプ",
      "使い方",
    ],
    ko: [
      "무엇을 할 수 있나요",
      "뭘 할 수 있어요",
      "뭐 할 수 있어",
      "누구세요",
      "도움말",
      "너는 누구야",
    ],
  },
};

const CJK =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

/** Words around a greeting that change nothing ("hi robotheca"). */
const FILLER = new Set([
  "there",
  "robotheca",
  "assistant",
  "bot",
  "everyone",
  "all",
  "l",
  "the",
]);

const normalize = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\p{P}\p{S}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const withoutFiller = (text: string) =>
  text
    .split(" ")
    .filter((w) => !FILLER.has(w))
    .join(" ")
    .trim();

function match(
  text: string,
  kinds: SmallTalkKind[],
): { kind: SmallTalkKind; language: WelcomeLanguage } | null {
  for (const kind of kinds) {
    for (const [language, phrases] of Object.entries(PHRASES[kind])) {
      if (phrases.includes(text)) {
        return { kind, language: language as WelcomeLanguage };
      }
    }
  }
  return null;
}

/**
 * The message, when it is only small talk: a greeting, thanks, or a
 * question about the assistant itself ("hi, what can you do?" counts as
 * the last). Anything else is a real question: null.
 */
export function smallTalk(
  question: string,
): { kind: SmallTalkKind; language: WelcomeLanguage } | null {
  const text = normalize(question);
  if (!text || text.length > 60) return null;
  const whole =
    match(text, ["capabilities", "thanks", "greeting"]) ??
    match(withoutFiller(text), ["capabilities", "thanks", "greeting"]);
  if (whole) return whole;
  // "Hi, what can you do?": a greeting, then one of the others.
  for (const greetings of Object.values(PHRASES.greeting)) {
    for (const g of greetings) {
      // Chinese, Japanese and Korean write no space after the greeting.
      const rest = text.startsWith(`${g} `)
        ? text.slice(g.length + 1)
        : CJK.test(g) && text.startsWith(g)
          ? text.slice(g.length).trim()
          : null;
      if (!rest) continue;
      const after = match(withoutFiller(rest), ["capabilities", "thanks"]);
      if (after) return after;
    }
  }
  return null;
}

interface Words {
  robotIntro: (name: string) => string;
  generalIntro: string;
  robotThanks: (name: string) => string;
  generalThanks: string;
  hi: string;
  tryThese: string;
  robotExamples: (name: string) => string[];
  generalExamples: string[];
}

const WORDS: Record<WelcomeLanguage, Words> = {
  en: {
    hi: "Hi! ",
    robotIntro: (name) =>
      `I'm Robotheca's build assistant. I answer questions about ${name} from its guide, its parts list and Robotheca's facts, and I link to where each answer comes from.`,
    generalIntro:
      "I'm Robotheca's build assistant. I help you choose a robot to build from the robots on Robotheca: by budget, by level, or by the parts you already have.",
    robotThanks: (name) =>
      `You're welcome! Ask me anything else about building ${name}.`,
    generalThanks:
      "You're welcome! Ask me anything else about choosing a robot to build.",
    tryThese: "Try one of these:",
    robotExamples: (name) => [
      `Which motors does ${name} use?`,
      "How long does it take to build?",
      "What do the parts cost?",
    ],
    generalExamples: [
      "I have 4 SG90 servos and an ESP32: what can I build?",
      "Best robot under €200 for a beginner?",
      "Which robots use STS3215 servos?",
    ],
  },
  fr: {
    hi: "Bonjour ! ",
    robotIntro: (name) =>
      `Je suis l'assistant de construction de Robotheca. Je réponds à vos questions sur ${name} à partir de son guide, de sa liste de pièces et des informations de Robotheca, et j'indique d'où vient chaque réponse.`,
    generalIntro:
      "Je suis l'assistant de construction de Robotheca. Je vous aide à choisir un robot à construire parmi ceux de Robotheca : selon votre budget, votre niveau ou les pièces que vous avez déjà.",
    robotThanks: (name) =>
      `Avec plaisir ! Posez-moi une autre question sur la construction de ${name}.`,
    generalThanks:
      "Avec plaisir ! Posez-moi une autre question pour choisir un robot à construire.",
    tryThese: "Par exemple :",
    robotExamples: (name) => [
      `Quels moteurs utilise ${name} ?`,
      "Combien de temps faut-il pour le construire ?",
      "Combien coûtent les pièces ?",
    ],
    generalExamples: [
      "J'ai 4 servos SG90 et un ESP32 : que puis-je construire ?",
      "Quel est le meilleur robot à moins de 200 € pour un débutant ?",
      "Quels robots utilisent des servos STS3215 ?",
    ],
  },
  zh: {
    hi: "你好！",
    robotIntro: (name) =>
      `我是 Robotheca 的组装助手。我会根据 ${name} 的指南、零件清单和 Robotheca 整理的信息回答你的问题，并附上每个答案的出处。`,
    generalIntro:
      "我是 Robotheca 的组装助手。我可以帮你从 Robotheca 上的机器人中挑选一个来制作：按预算、按难度，或按你手头已有的零件。",
    robotThanks: (name) => `不客气！关于制作 ${name} 还有什么问题，随时问我。`,
    generalThanks: "不客气！想挑选要制作的机器人，随时问我。",
    tryThese: "可以这样问：",
    robotExamples: (name) => [
      `${name} 用的是什么电机？`,
      "制作它需要多长时间？",
      "零件一共多少钱？",
    ],
    generalExamples: [
      "我有 4 个 SG90 舵机和一块 ESP32，能做什么？",
      "适合新手、200 欧元以内的最佳机器人是哪个？",
      "哪些机器人使用 STS3215 舵机？",
    ],
  },
  ja: {
    hi: "こんにちは！",
    robotIntro: (name) =>
      `Robotheca の組み立てアシスタントです。${name} のガイド、部品リスト、Robotheca の情報をもとに質問に答え、それぞれの答えの出典も示します。`,
    generalIntro:
      "Robotheca の組み立てアシスタントです。予算、難易度、手持ちの部品から、Robotheca にあるロボットの中で作るものを選ぶお手伝いをします。",
    robotThanks: (name) =>
      `どういたしまして！${name} の組み立てについて、ほかにも何でも聞いてください。`,
    generalThanks:
      "どういたしまして！作るロボット選びについて、ほかにも何でも聞いてください。",
    tryThese: "たとえば：",
    robotExamples: (name) => [
      `${name} にはどんなモーターが使われていますか？`,
      "組み立てにはどれくらい時間がかかりますか？",
      "部品代はいくらですか？",
    ],
    generalExamples: [
      "SG90 サーボ 4 個と ESP32 があります。何が作れますか？",
      "初心者向けで 200 ユーロ以下のおすすめロボットは？",
      "STS3215 サーボを使うロボットは？",
    ],
  },
  ko: {
    hi: "안녕하세요! ",
    robotIntro: (name) =>
      `Robotheca의 조립 도우미입니다. ${name}의 가이드, 부품 목록, Robotheca의 정보를 바탕으로 질문에 답하고, 각 답의 출처도 알려 드려요.`,
    generalIntro:
      "Robotheca의 조립 도우미입니다. 예산, 난이도, 이미 가진 부품에 맞춰 Robotheca의 로봇 중에서 만들 로봇을 고르도록 도와드려요.",
    robotThanks: (name) =>
      `천만에요! ${name} 조립에 대해 더 궁금한 점이 있으면 물어보세요.`,
    generalThanks:
      "천만에요! 만들 로봇 고르기에 대해 더 궁금한 점이 있으면 물어보세요.",
    tryThese: "예를 들어:",
    robotExamples: (name) => [
      `${name}에는 어떤 모터가 쓰이나요?`,
      "조립하는 데 얼마나 걸리나요?",
      "부품 비용은 얼마인가요?",
    ],
    generalExamples: [
      "SG90 서보 4개와 ESP32가 있어요. 무엇을 만들 수 있나요?",
      "초보자에게 맞는 200유로 이하 최고의 로봇은?",
      "STS3215 서보를 쓰는 로봇은?",
    ],
  },
};

export interface Welcome {
  text: string;
  /** Introduces the examples ("Try one of these:"). */
  tryThese: string;
  examples: string[];
  language: WelcomeLanguage;
}

/** The fixed reply, for a robot page (its name) or for the other pages. */
export function welcome(
  talk: { kind: SmallTalkKind; language: WelcomeLanguage },
  robotName: string | null,
): Welcome {
  const w = WORDS[talk.language];
  const text =
    talk.kind === "thanks"
      ? robotName
        ? w.robotThanks(robotName)
        : w.generalThanks
      : `${talk.kind === "greeting" ? w.hi : ""}${
          robotName ? w.robotIntro(robotName) : w.generalIntro
        }`;
  return {
    text,
    tryThese: w.tryThese,
    examples: robotName ? w.robotExamples(robotName) : w.generalExamples,
    language: talk.language,
  };
}
