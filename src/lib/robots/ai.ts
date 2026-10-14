import type { TreeEntry } from "./repo-files";

// "Works with AI" (public beta step 3b, approved by the owner on
// 2026-10-11, built 2026-10-14): a label on robots whose repository proves
// they work with AI, with the proof shown and linked. Read only from the
// file list at the pinned commit (no file is opened, nothing is run), from
// robot.yaml and from Robotheca's notes; never guessed. A wrong "Works with
// AI" is worse than a missing one, so every rule prefers precision: whole
// words, code files only, bundled libraries, build output and documents
// left out, and hedged notes ("planned", "such as") ignored.

/** The label on cards and the Explore filter (label=works_with_ai). */
export const AI_LABEL = "works_with_ai";

/**
 * An admin's correction (Robot.labels, database only): the evidence found is
 * wrong, so the robot gets no label and its page no "Works with AI" section.
 */
export const NOT_AI_LABEL = "not_ai";

export type AiEvidenceKind = "lerobot" | "model" | "code" | "notes";

/** Where the proof is. */
export type AiEvidenceSource =
  /** A file or folder of the repository at the pinned commit (`path`). */
  | "files"
  /** robot.yaml: `software.framework`, or an `ai_models` entry (`url`). */
  | "robot.yaml"
  /** Robotheca's notes: "What it can do" or "How to run it". */
  | "capabilities"
  | "how-to-run";

export interface AiEvidence {
  kind: AiEvidenceKind;
  /** One short sentence, e.g. "Ships a trained model: policy.onnx". */
  text: string;
  source: AiEvidenceSource;
  /** source "files": the file or folder it rests on. */
  path: string | null;
  /** An `ai_models` entry of robot.yaml: the model's page (http or https). */
  url: string | null;
}

export interface AiInput {
  /** The files at the pinned commit (Robot.repoTree), or aiFiles() of them. */
  tree: TreeEntry[] | null;
  /** robot.yaml `software` (Robot.software). */
  software: unknown;
  /** robot.yaml `ai_models` (Robot.aiModels). */
  aiModels: unknown;
  /** Robotheca's notes (Robot.about). */
  about: unknown;
  /** Editorial labels: NOT_AI_LABEL hides every piece of evidence. */
  labels?: string[];
}

// Folders whose files are not the robot's own work: bundled libraries (the
// list of THIRD_PARTY_PATH in src/lib/import/licenses.ts and of
// src/lib/robots/software.ts), packaged apps (PyInstaller's _internal),
// build output, editor and tool settings (.claude/, .github/: a developer's
// assistant is not the robot's AI), benchmarks (they compare tools, they
// don't use them) and documents (a paper about reinforcement learning
// proves nothing about the robot).
const BUNDLED =
  /(^|\/)(lib|libs|libraries|third[-_ ]?party|3rd[-_ ]?party|vendors?|externals?|deps|drivers|middlewares?|components|managed_components|node_modules|site-packages|dist-packages|_internal|\.?venv|__pycache__|\.pio|build|build_isolated|devel|install|dist|cmake-build-[^/]*|CMakeFiles|\.gradle|CMSIS|\.git|\.github|\.claude|\.cursor|\.vscode|\.idea|benchmarks?|benchmarking)\//i;
const DOCUMENTS =
  /(^|\/)([^/]*[^a-z/])?(docs?|documents?|documentation|papers?|datasheets?)\//i;

const bundled = (path: string) => BUNDLED.test(path) || DOCUMENTS.test(path);

/** Code and configuration: where a library's name in a path means use. */
const CODE =
  /\.(py|pyi|ipynb|c|h|cc|cpp|cxx|hh|hpp|hxx|cs|java|kt|js|mjs|cjs|jsx|ts|tsx|swift|rs|go|ino|m|mm|lua|sh|bash|launch|xml|ya?ml|toml|json|cfg|ini)$/i;

/**
 * Trained model files: these formats hold nothing else, nor do the weight
 * shards of a TensorFlow.js model ("group1-shard1of5").
 */
const MODEL =
  /\.(pt|pth|onnx|tflite|safetensors|ckpt|engine|trt|kmodel|rknn|gguf|mlmodel|caffemodel|keras|mnn|pdmodel|pdiparams|xmodel|hef)$|(^|\/)group\d+-shard\d+of\d+(\.bin)?$/i;
/**
 * Formats also used for other things (firmware .bin, data .h5, protobuf
 * .pb): a model only when its path names a model or a model format
 * ("yolov4.weights", "openvino/model.bin", "saved_model.pb"). An assistant's
 * name is not enough: "xiaozhi-esp32.bin" is firmware.
 */
const MAYBE_MODEL = /\.(h5|pb|weights|blob|bin|param)$/i;
const MODEL_NAME =
  / (yolo|darknet|openvino|ncnn|tensorflow|tflite|keras|tensorrt|onnx|rknn|mobilenet|resnet|efficientnet|movenet|posenet|blazeface|saved model|frozen (inference )?graph)/;
/** Smaller files are placeholders (a Git LFS pointer is about 130 bytes). */
const MIN_MODEL_BYTES = 100;

interface Term {
  kind: "lerobot" | "code";
  text: string;
  /**
   * Tested on a folder or file name as lower-case words between spaces
   * (" yolo processor py "): a leading space is the start of a word, so
   * "torchlight" or "CableRobot" never match.
   */
  re: RegExp;
  /** Also split camelCase ("DetectorYoloV5"): only for unmistakable names. */
  camel?: boolean;
}

// In the order shown. Left out on purpose: "gpt" (a general-purpose timer
// on microcontrollers, and Gerber .GPT files), "gemini" (also a depth
// camera), "claude" (CLAUDE.md is a developer's assistant), "policy"
// (storage and power policies), "OpenCV" (classic computer vision), "llama"
// alone, and "AI" in names ("AI-Thinker" boards, "ai_" prefixes).
const TERMS: Term[] = [
  { kind: "lerobot", text: "Has LeRobot code", re: / lerobot/ },
  {
    kind: "code",
    text: "Uses computer vision: YOLO",
    re: / yolo/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses computer vision: Ultralytics",
    re: / ultralytics/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses computer vision: MediaPipe",
    re: / mediapipe/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses an AI voice assistant: Xiaozhi",
    re: / xiaozhi/,
    camel: true,
  },
  { kind: "code", text: "Uses a large language model", re: / llms? / },
  { kind: "code", text: "Uses a language model: OpenAI", re: / openai/ },
  { kind: "code", text: "Uses a language model: ChatGPT", re: / chatgpt/ },
  {
    kind: "code",
    text: "Uses a language model: Ollama",
    re: / ollama/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses a language model: llama.cpp",
    re: / llama ?cpp /,
  },
  { kind: "code", text: "Uses a language model: DeepSeek", re: / deepseek/ },
  {
    kind: "code",
    text: "Uses a language model: Qwen",
    re: / qwen/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses a language model: Doubao",
    re: / doubao/,
    camel: true,
  },
  { kind: "code", text: "Uses a language model: DashScope", re: / dashscope/ },
  { kind: "code", text: "Uses a language model: LangChain", re: / langchain/ },
  { kind: "code", text: "Uses a language model: ChatGLM", re: / chatglm/ },
  { kind: "code", text: "Uses a language model: Coze", re: / coze / },
  { kind: "code", text: "Uses a language model: Anthropic", re: / anthropic/ },
  { kind: "code", text: "Uses speech recognition: Whisper", re: / whisper / },
  {
    kind: "code",
    text: "Uses speech recognition: Vosk",
    re: / vosk/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses speech recognition: SenseVoice",
    re: / sense ?voice/,
    camel: true,
  },
  { kind: "code", text: "Uses speech recognition: FunASR", re: / funasr/ },
  {
    kind: "code",
    text: "Uses a vision-language-action model",
    re: / (open|smol)?vla /,
  },
  {
    kind: "code",
    text: "Uses a vision-language-action model: GR00T",
    re: / gr00t/,
  },
  {
    kind: "code",
    text: "Uses reinforcement learning",
    re: / reinforcement ?learning /,
  },
  { kind: "code", text: "Uses reinforcement learning: rsl_rl", re: / rsl rl / },
  {
    kind: "code",
    text: "Uses reinforcement learning: legged_gym",
    re: / legged gym /,
  },
  {
    kind: "code",
    text: "Uses reinforcement learning: Isaac Gym",
    re: / isaac ?gym /,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses reinforcement learning: Isaac Lab",
    re: / isaac ?lab /,
    camel: true,
  },
  { kind: "code", text: "Uses reinforcement learning: mjlab", re: / mjlab / },
  {
    kind: "code",
    text: "Uses reinforcement learning: Stable-Baselines3",
    re: / stable ?baselines3? /,
  },
  {
    kind: "code",
    text: "Uses imitation learning",
    re: / imitation ?learning /,
  },
  {
    kind: "code",
    text: "Uses imitation learning: Diffusion Policy",
    re: / diffusion ?polic(y|ies) /,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: TensorFlow",
    re: / tensorflow/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: TensorFlow Lite",
    re: / tflite/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: TensorFlow.js",
    re: / tfjs /,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: PyTorch",
    re: / (py|lib)?torch(script|vision|audio)? /,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: ONNX",
    re: / onnx/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: TensorRT",
    re: / tensorrt/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: OpenVINO",
    re: / openvino/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: Keras",
    re: / keras /,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: ncnn",
    re: / ncnn /,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: RKNN",
    re: / rknn/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: PaddlePaddle",
    re: / paddle(paddle|ocr|detection|lite|speech|hub|seg)/,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: Hugging Face",
    re: / hugging ?face/,
    camel: true,
  },
  {
    kind: "code",
    text: "Uses a machine-learning library: Edge Impulse",
    re: / edge ?impulse/,
    camel: true,
  },
];

/**
 * A cheap first test on the whole path (most paths name no AI at all):
 * every term above needs one of these letters runs.
 */
const HINT =
  /yolo|ultralytics|mediapipe|xiaozhi|llm|openai|chatgpt|ollama|llama|deepseek|qwen|doubao|dashscope|langchain|chatglm|coze|anthropic|whisper|vosk|voice|funasr|vla|gr00t|reinforcement|rsl|legged|isaac|mjlab|baselines|imitation|diffusion|tensorflow|tflite|tfjs|torch|onnx|tensorrt|openvino|keras|ncnn|rknn|paddle|hugging|impulse|lerobot/i;

/** " yolo processor py ": lower-case words between spaces. */
const words = (name: string) =>
  ` ${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;

/** "DetectorYoloV5" → " detector yolo v5 ". */
const camelWords = (name: string) =>
  words(name.replace(/([a-z0-9])([A-Z])/g, "$1 $2"));

function termsIn(name: string, seen: Map<string, Term[]>): Term[] {
  let found = seen.get(name);
  if (!found) {
    const plain = words(name);
    const camel = camelWords(name);
    found = HINT.test(name)
      ? TERMS.filter((t) => t.re.test(plain) || (t.camel && t.re.test(camel)))
      : [];
    seen.set(name, found);
  }
  return found;
}

const isModel = ([path, size]: TreeEntry) =>
  size >= MIN_MODEL_BYTES &&
  (MODEL.test(path) ||
    (MAYBE_MODEL.test(path) && MODEL_NAME.test(words(path))));

const isAiCode = ([path]: TreeEntry, seen: Map<string, Term[]>) =>
  CODE.test(path) &&
  HINT.test(path) &&
  path.split("/").some((name) => termsIn(name, seen).length > 0);

/**
 * The files that may show a robot works with AI: what aiEvidence() reads
 * of a file list. Small enough to keep for the robot list (a few dozen
 * entries where the list has thousands); aiEvidence() of these gives the
 * same answer as of the whole list.
 */
export function aiFiles(tree: TreeEntry[] | null): TreeEntry[] {
  const seen = new Map<string, Term[]>();
  return (tree ?? []).filter(
    (entry) => !bundled(entry[0]) && (isModel(entry) || isAiCode(entry, seen)),
  );
}

const depth = (path: string) => path.split("/").length;
const baseName = (path: string) => path.split("/").pop() ?? path;
const shallowFirst = (a: string, b: string) =>
  depth(a) - depth(b) || (a < b ? -1 : a > b ? 1 : 0);

const MAX_CODE = 6;
const MAX_NOTES = 3;
const MAX_DECLARED = 3;

function fileEvidence(files: TreeEntry[]): AiEvidence[] {
  const seen = new Map<string, Term[]>();
  const out: AiEvidence[] = [];

  // One item for the trained models, with how many files they take (a
  // model can be several: checkpoints, shards).
  const models = files
    .filter(isModel)
    .map(([path]) => path)
    .sort(
      (a, b) =>
        Number(!MODEL.test(a)) - Number(!MODEL.test(b)) || shallowFirst(a, b),
    );

  // Per term, the shallowest file or folder whose name has it.
  const found = new Map<Term, string>();
  for (const entry of files) {
    if (!isAiCode(entry, seen)) continue;
    const names = entry[0].split("/");
    names.forEach((name, i) => {
      for (const term of termsIn(name, seen)) {
        const path = names.slice(0, i + 1).join("/");
        const kept = found.get(term);
        if (!kept || shallowFirst(path, kept) < 0) found.set(term, path);
      }
    });
  }
  const terms = TERMS.filter((t) => found.has(t));

  for (const term of terms.filter((t) => t.kind === "lerobot")) {
    out.push(item("lerobot", term.text, "files", found.get(term)!));
  }
  if (models.length > 0) {
    const first = baseName(models[0]);
    out.push(
      item(
        "model",
        models.length === 1
          ? `Ships a trained model: ${first}`
          : `Ships trained model files: ${first} and ${models.length - 1} more`,
        "files",
        models[0],
      ),
    );
  }
  for (const term of terms
    .filter((t) => t.kind === "code")
    .slice(0, MAX_CODE)) {
    out.push(item("code", term.text, "files", found.get(term)!));
  }
  return out;
}

function item(
  kind: AiEvidenceKind,
  text: string,
  source: AiEvidenceSource,
  path: string | null = null,
  url: string | null = null,
): AiEvidence {
  return { kind, text, source, path, url };
}

// Robotheca's notes (src/lib/describe/about.ts) that name an AI ability.
// "AI" alone, in capitals, as a word ("AI voice", "AI-powered"), but not
// the "AI-Thinker" boards or part numbers ("AI-M61").
const NOTE_AI: RegExp[] = [
  /\bAI\b(?![-\s]?Thinker)(?!-[A-Z0-9])/,
  /\b(reinforcement|imitation|machine|deep|robot) learning\b/i,
  /\bneural networks?\b/i,
  /\blanguage models?\b/i,
  /\bLLMs?\b/,
  /\bVLA\b/,
  /\bvision[- ]language\b/i,
  /\bLeRobot\b/i,
  /\btrained (AI |neural[- ]network |machine[- ]learning )?models?\b/i,
  /\bYOLO/i,
  /\b(TensorFlow|TensorRT|OpenVINO|MediaPipe|PyTorch|ONNX|SenseVoice|DeepSeek|Doubao|ChatGPT|OpenAI|Ollama|Xiaozhi|Stable-Baselines)/i,
  /\b(Keras|Qwen|Coze)\b/i,
  /\bWhisper\b/,
];
/** A note that only hopes or compares: "planned", "could", "in simulation". */
const HEDGED =
  /\b(planned|plans? to|upcoming|future|not yet|in simulation|could|might|would|will)\b/i;
/** Before the AI word: "such as TensorFlow.js", "no AI", "without LeRobot". */
const HEDGED_BEFORE = /\b(such as|for example|no|not|without)\b|\be\.g\./i;

function noteNamesAi(note: string): boolean {
  if (HEDGED.test(note)) return false;
  return NOTE_AI.some((re) => {
    const match = re.exec(note);
    return match !== null && !HEDGED_BEFORE.test(note.slice(0, match.index));
  });
}

const strings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string")
    : [];

function noteEvidence(about: unknown): AiEvidence[] {
  if (!about || typeof about !== "object") return [];
  const a = about as { capabilities?: unknown; howToRun?: unknown };
  const notes: Array<[string, AiEvidenceSource]> = [
    ...strings(a.capabilities).map((n): [string, AiEvidenceSource] => [
      n,
      "capabilities",
    ]),
    ...strings(a.howToRun).map((n): [string, AiEvidenceSource] => [
      n,
      "how-to-run",
    ]),
  ];
  return notes
    .filter(([note]) => noteNamesAi(note))
    .slice(0, MAX_NOTES)
    .map(([note, source]) => item("notes", note, source));
}

function yamlEvidence(software: unknown, aiModels: unknown): AiEvidence[] {
  const out: AiEvidence[] = [];
  const framework =
    software && typeof software === "object"
      ? (software as { framework?: unknown }).framework
      : null;
  if (
    typeof framework === "string" &&
    framework.trim().toLowerCase() === "lerobot"
  ) {
    out.push(item("lerobot", "Runs LeRobot", "robot.yaml"));
  }
  const models = Array.isArray(aiModels) ? aiModels : [];
  for (const model of models.slice(0, MAX_DECLARED)) {
    const { name, url } = (model ?? {}) as { name?: unknown; url?: unknown };
    // robot.yaml allows http(s) addresses only; checked again before a link.
    if (typeof name !== "string" || !name.trim()) continue;
    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) continue;
    out.push(
      item(
        "model",
        `Uses a trained model: ${name.trim().slice(0, 80)}`,
        "robot.yaml",
        null,
        url,
      ),
    );
  }
  return out;
}

/**
 * Why a robot works with AI, each reason with its proof; empty when its
 * files, robot.yaml and Robotheca's notes show nothing, or an admin said
 * the evidence is wrong (NOT_AI_LABEL). LeRobot first, then trained
 * models, AI code, and Robotheca's notes.
 */
export function aiEvidence(robot: AiInput): AiEvidence[] {
  if (robot.labels?.includes(NOT_AI_LABEL)) return [];
  const yaml = yamlEvidence(robot.software, robot.aiModels);
  const files = fileEvidence(aiFiles(robot.tree));
  return [
    ...yaml.filter((e) => e.kind === "lerobot"),
    ...files.filter((e) => e.kind === "lerobot"),
    ...files.filter((e) => e.kind === "model"),
    ...yaml.filter((e) => e.kind === "model"),
    ...files.filter((e) => e.kind === "code"),
    ...noteEvidence(robot.about),
  ];
}

/**
 * A robot's editorial labels with "Works with AI" when the evidence holds:
 * the label is never taken from the database as it is, so it always has
 * proof behind it.
 */
export function withAiLabel(labels: string[], evidence: AiEvidence[]) {
  const others = labels.filter((l) => l !== AI_LABEL);
  return evidence.length > 0 ? [...others, AI_LABEL] : others;
}
