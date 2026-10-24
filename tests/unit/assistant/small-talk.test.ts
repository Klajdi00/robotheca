import { describe, expect, it } from "vitest";
import { smallTalk, welcome } from "@/lib/assistant/small-talk";

// Greetings, thanks and "what can you do?" get a fixed welcome, without a
// model (the owner, 2026-10-24), in Robotheca's five languages.

describe("smallTalk", () => {
  it.each([
    ["Hi", "greeting", "en"],
    // The owner's second test (2026-10-24), and their list.
    ["Hi!", "greeting", "en"],
    ["HI!!!", "greeting", "en"],
    ["hello there", "greeting", "en"],
    ["Hello! 😊", "greeting", "en"],
    ["salut", "greeting", "fr"],
    ["hello there!", "greeting", "en"],
    ["Bonjour", "greeting", "fr"],
    ["Salut 👋", "greeting", "fr"],
    ["你好", "greeting", "zh"],
    ["こんにちは！", "greeting", "ja"],
    ["안녕하세요", "greeting", "ko"],
    ["Thanks!", "thanks", "en"],
    ["merci beaucoup", "thanks", "fr"],
    ["谢谢", "thanks", "zh"],
    ["ありがとうございます", "thanks", "ja"],
    ["감사합니다", "thanks", "ko"],
    ["What can you do?", "capabilities", "en"],
    ["Hi, what can you do?", "capabilities", "en"],
    ["Que peux-tu faire ?", "capabilities", "fr"],
    ["你好，你能做什么？", "capabilities", "zh"],
    ["何ができますか？", "capabilities", "ja"],
    ["무엇을 할 수 있나요?", "capabilities", "ko"],
  ])("%s → %s (%s)", (text, kind, language) => {
    expect(smallTalk(text)).toEqual({ kind, language });
  });

  it.each([
    "Hi, which servos does it use?",
    "How is the Raspberry Pi 5 powered?",
    "I have 4 SG90 servos and an ESP32, what can I build?",
    "thanks, and what voltage does the motor need?",
    "help me wire the motor driver",
  ])("leaves a real question to the assistant: %s", (text) => {
    expect(smallTalk(text)).toBeNull();
  });
});

describe("welcome", () => {
  it("says what it does and gives examples for the robot page", () => {
    const w = welcome({ kind: "greeting", language: "en" }, "LeKiwi");
    expect(w.text).toMatch(/^Hi! I'm Robotheca's build assistant/);
    expect(w.text).toContain("LeKiwi");
    expect(w.examples).toHaveLength(3);
    expect(w.examples[0]).toBe("Which motors does LeKiwi use?");
  });

  it("helps choose a robot elsewhere, in the person's language", () => {
    const w = welcome({ kind: "capabilities", language: "fr" }, null);
    expect(w.text).toMatch(/^Je suis l'assistant de construction de Robotheca/);
    expect(w.examples).toContain(
      "Quel est le meilleur robot à moins de 200 € pour un débutant ?",
    );
    expect(welcome({ kind: "thanks", language: "ja" }, null).text).toMatch(
      /^どういたしまして/,
    );
  });
});
