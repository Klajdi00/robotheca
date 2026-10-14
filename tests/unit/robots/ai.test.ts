import { describe, expect, it } from "vitest";
import {
  AI_LABEL,
  aiEvidence,
  aiFiles,
  NOT_AI_LABEL,
  withAiLabel,
  type AiInput,
} from "@/lib/robots/ai";
import type { TreeEntry } from "@/lib/robots/repo-files";

// "Works with AI" (public beta step 3b, 2026-10-14). The paths come from
// robots published on Robotheca; the false positives are ones the rules
// met in the real file lists.

const input = (extra: Partial<AiInput> = {}): AiInput => ({
  tree: null,
  software: null,
  aiModels: null,
  about: null,
  ...extra,
});

const files = (...paths: string[]): TreeEntry[] =>
  paths.map((p) => [p, 50_000]);

const texts = (extra: Partial<AiInput>) =>
  aiEvidence(input(extra)).map((e) => e.text);

describe("trained model files", () => {
  it("ships a model: one item, with how many files", () => {
    const evidence = aiEvidence(
      input({
        tree: files(
          "05_software/real/sim2real_ros2/policies/model_rough.onnx",
          "05_software/real/sim2real_ros2/policies/model_84_fp16.engine",
          "README.md",
        ),
      }),
    );
    expect(evidence).toEqual([
      {
        kind: "model",
        text: "Ships trained model files: model_84_fp16.engine and 1 more",
        source: "files",
        path: "05_software/real/sim2real_ros2/policies/model_84_fp16.engine",
        url: null,
      },
    ]);
    expect(texts({ tree: files("BEST_WALK_ONNX.onnx") })).toEqual([
      "Ships a trained model: BEST_WALK_ONNX.onnx",
    ]);
  });

  it("knows formats for small boards and the browser", () => {
    for (const path of [
      "vision/k230/hostage-detection/mp_deployment_source/best.kmodel",
      "Calculation_Unit/model/best.pt",
      "models/policy.safetensors",
      "software/remote_center/sdcard/models/coco-ssd/group1-shard1of5",
    ]) {
      expect(aiEvidence(input({ tree: files(path) }))[0]?.kind).toBe("model");
    }
  });

  it("counts a shared format only when the path names a model", () => {
    expect(texts({ tree: files("darknet/yolov4-tiny.weights") })).toEqual([
      "Ships a trained model: yolov4-tiny.weights",
    ]);
    expect(texts({ tree: files("export/saved_model.pb") })).toEqual([
      "Ships a trained model: saved_model.pb",
    ]);
    // Firmware, fonts, data and placeholders.
    expect(
      texts({
        tree: [
          ...files(
            "esp32/micropython_camera.bin",
            "firmware/xiaozhi-esp32.bin",
            "Picture/PCtoLCD2002/Gb2312.PTL",
            "robolab/data/motions/rpo_gmr/move_back.pkl",
            "robots/rpo/motions/dance0.npz",
            "software/models/yolov8n-face-lindevs.onnx.bak",
            "sensors/calibration.h5",
          ),
          ["models/empty.onnx", 0],
        ],
      }),
    ).toEqual([]);
  });

  it("leaves out bundled libraries, build output and packaged apps", () => {
    expect(
      texts({
        tree: files(
          "modules/firmware/orangepi-build/external/packages/bsp/rk356x/opt/rknn_yolov5_demo/model/yolov5s.rknn",
          "dist/_internal/models/detector.onnx",
          "node_modules/@tensorflow-models/coco-ssd/model.onnx",
          "third_party/esp-who/models/face.tflite",
          "build/CMakeFiles/3.30.2/net.pt",
        ),
      }),
    ).toEqual([]);
  });
});

describe("AI code, by name", () => {
  it("names the library and links the file or folder that has it", () => {
    const evidence = aiEvidence(
      input({
        tree: files(
          "Calculation_Unit/src/yolo_processor.py",
          "firmware/dualeye/main/atlas_llm_client.c",
          "MindPaw_main/src/doubao_agent.cpp",
          "software/raspberry_pi/digital_twin/backend/xiaozhi_bridge.py",
          "jetbot/ssd_tensorrt/ssd_tensorrt.py",
        ),
      }),
    );
    expect(evidence.map((e) => [e.text, e.path])).toEqual([
      ["Uses computer vision: YOLO", "Calculation_Unit/src/yolo_processor.py"],
      [
        "Uses an AI voice assistant: Xiaozhi",
        "software/raspberry_pi/digital_twin/backend/xiaozhi_bridge.py",
      ],
      [
        "Uses a large language model",
        "firmware/dualeye/main/atlas_llm_client.c",
      ],
      ["Uses a language model: Doubao", "MindPaw_main/src/doubao_agent.cpp"],
      ["Uses a machine-learning library: TensorRT", "jetbot/ssd_tensorrt"],
    ]);
    expect(evidence.every((e) => e.kind === "code")).toBe(true);
  });

  it("splits camelCase only for names that can't be mistaken", () => {
    expect(
      texts({ tree: files("ios/OpenBot/tflite/DetectorFloatYoloV4.swift") }),
    ).toEqual([
      "Uses computer vision: YOLO",
      "Uses a machine-learning library: TensorFlow Lite",
    ]);
    expect(texts({ tree: files("train/IsaacLabEnv.py") })).toEqual([
      "Uses reinforcement learning: Isaac Lab",
    ]);
    // "TorchLight" is a lamp, not PyTorch.
    expect(texts({ tree: files("src/TorchLight.cs") })).toEqual([]);
    expect(texts({ tree: files("utils/torch_utils.py") })).toEqual([
      "Uses a machine-learning library: PyTorch",
    ]);
  });

  it("knows robot learning", () => {
    expect(
      texts({
        tree: files(
          "05_software/train/rc_mjlab/src/robot/rsl_rl/runner.py",
          "software/src/applications/imitation_learning/__init__.py",
          "policy/vla_inference.py",
        ),
      }),
    ).toEqual([
      "Uses a vision-language-action model",
      "Uses reinforcement learning: rsl_rl",
      "Uses reinforcement learning: mjlab",
      "Uses imitation learning",
    ]);
  });

  it("ignores words that only contain an AI name, and other files", () => {
    expect(
      texts({
        tree: files(
          // Gerber paste layers and a microcontroller's general-purpose timer.
          "1.Hardware/ServoDrive/Gerber/ServoDrive.GPT",
          "src/IfxGpt12_bf.h",
          // "llm", "vla", "lerobot", "keras", "torch" inside other words.
          "3.Software/Unity/Assets/Scripts/ScrollMechanic.cs",
          "net/vlan_config.h",
          "Asia/Vladivostok.json",
          "software/server/src/controllers/robot/CableRobot.h",
          "src/BlinkerAssistant.h",
          "chart/demos/StaticCollectorChart.java",
          "src/torchlight.c",
          // Storage and power policies are not learned ones.
          "firmware/src/power_policy.cpp",
          // Pictures, CAD and documents name AI without using it.
          "hardware/extras/STL/LeRobot_Block.STL",
          "media/lerobot-logo-light.png",
          "community/sim-to-real-vla.gif",
          "resource/xiaozhi.jpg",
          "docs/xiaozhi_integration.md",
          "4.Paper/A Reinforcement Learning Approach.pdf",
          "hardware/Metal_Parts/02_Base_Reinforcement_Part.step",
          // A depth camera, not the language model.
          "camera/gemini2_driver.py",
        ),
      }),
    ).toEqual([]);
  });

  it("ignores a developer's assistant, bundled code, documents and benchmarks", () => {
    expect(
      texts({
        tree: files(
          ".claude/settings.local.json",
          ".github/workflows/gpt_review.yml",
          ".github/workflows/llm_review.yml",
          "lib/Adafruit_NeoPixel/kendyte_k210_yolo.c",
          "firmware/components/esp-sr/whisper_stub.c",
          "3.Document/python/hightorque_robot/tests/test_torch.py",
          "doc/jetson/onnx_notes.py",
          "src/simulation/mani_skill/examples/benchmarking/isaac_lab_gpu_sim.py",
          "build_isolated/cartographer/yolo_node.cpp",
        ),
      }),
    ).toEqual([]);
  });
});

describe("LeRobot", () => {
  it("from robot.yaml, then from the code", () => {
    const evidence = aiEvidence(
      input({
        software: { framework: "LeRobot " },
        tree: files("src/uarm/scripts/Follower_Arm/LeRobot/uarm.py"),
      }),
    );
    expect(evidence).toEqual([
      {
        kind: "lerobot",
        text: "Runs LeRobot",
        source: "robot.yaml",
        path: null,
        url: null,
      },
      {
        kind: "lerobot",
        text: "Has LeRobot code",
        source: "files",
        path: "src/uarm/scripts/Follower_Arm/LeRobot",
        url: null,
      },
    ]);
    expect(texts({ software: { framework: "ros2" } })).toEqual([]);
  });
});

describe("robot.yaml ai_models", () => {
  it("links the model's page, http or https only", () => {
    const evidence = aiEvidence(
      input({
        aiModels: [
          {
            name: "ACT policy for SO-101",
            url: "https://huggingface.co/x/act",
          },
          { name: "Bad", url: "javascript:alert(1)" },
          { name: "", url: "https://example.org" },
        ],
      }),
    );
    expect(evidence).toEqual([
      {
        kind: "model",
        text: "Uses a trained model: ACT policy for SO-101",
        source: "robot.yaml",
        path: null,
        url: "https://huggingface.co/x/act",
      },
    ]);
  });
});

describe("Robotheca's notes", () => {
  const notes = (capabilities: string[], howToRun: string[] = []) =>
    texts({
      about: { capabilities, howToRun, electronics: [], wiring: [] },
    });

  it("takes notes that name an AI ability", () => {
    const kept = [
      "Walks on two legs using reinforcement learning policies",
      "AI voice interaction via microphone and speaker",
      "Visual grasping with depth camera and YOLO",
      "Integrates with Coze large language model for AI conversation",
      "Records demonstrations for imitation learning and works with LeRobot SO-101 datasets and policies",
      "Supports AI examples such as collision avoidance and road following using trained or pre-trained models.",
      "Performs OpenCV AI tasks with OAK-D-Lite camera",
    ];
    for (const note of kept) expect(notes([note])).toEqual([note]);
  });

  it("leaves out hopes, comparisons, negations and look-alikes", () => {
    expect(
      notes([
        "Supports extension in JavaScript with libraries such as OpenCV.js and TensorFlow.js.",
        "Walks using reinforcement learning in simulation",
        "A future version will follow people with YOLO",
        "No AI is needed: the arm follows recorded positions",
        "Designed as a hobby robot arm for learning projects, not for lifting heavy loads",
        "Streams video from an AI-Thinker ESP32-CAM board",
        "Amazon Alexa voice assistant used as a remote interface.",
        "Controlled via voice recognition",
        "Controlled via hand gesture recognition",
        "Follows a line using OpenCV",
        "Has a torch on the front for night driving",
      ]),
    ).toEqual([]);
  });

  it("reads what it can do and how to run it, not the electronics", () => {
    const evidence = aiEvidence(
      input({
        about: {
          capabilities: [
            "Moves on four wheel-legs using reinforcement learning policies",
          ],
          howToRun: ["Install LeRobot software on Raspberry Pi 5"],
          electronics: ["Atlas A200 AI acceleration module"],
        },
      }),
    );
    expect(evidence.map((e) => [e.kind, e.source])).toEqual([
      ["notes", "capabilities"],
      ["notes", "how-to-run"],
    ]);
    expect(
      texts({ about: { electronics: ["Atlas A200 AI acceleration module"] } }),
    ).toEqual([]);
  });

  it("shows three notes at most", () => {
    expect(
      notes([
        "Uses deep learning",
        "Uses machine learning",
        "Runs a neural network",
        "Runs a large language model",
      ]),
    ).toHaveLength(3);
  });
});

describe("the label", () => {
  const robot = input({
    software: { framework: "lerobot" },
    tree: files("BEST_WALK_ONNX.onnx", "src/yolo_processor.py"),
    about: { capabilities: ["Walks using reinforcement learning policies"] },
  });

  it("orders the proof: LeRobot, models, code, notes", () => {
    expect(aiEvidence(robot).map((e) => e.kind)).toEqual([
      "lerobot",
      "model",
      "code",
      "notes",
    ]);
  });

  it("an admin's correction hides it", () => {
    expect(aiEvidence({ ...robot, labels: [NOT_AI_LABEL] })).toEqual([]);
  });

  it("is added only with proof, never kept from the database alone", () => {
    expect(withAiLabel(["competition", AI_LABEL], [])).toEqual(["competition"]);
    expect(withAiLabel(["competition"], aiEvidence(robot))).toEqual([
      "competition",
      AI_LABEL,
    ]);
    expect(aiEvidence(input())).toEqual([]);
  });
});

describe("the robot list keeps only the files that matter", () => {
  const tree: TreeEntry[] = [
    ...files(
      "README.md",
      "hardware/base.step",
      "firmware/src/main.cpp",
      "lib/ArduinoJson/src/ArduinoJson.h",
      "policies/model_rough.onnx",
      "policies/model_84.onnx",
      "src/yolo_processor.py",
      "src/TorchLight.cs",
      ".claude/settings.local.json",
    ),
    ...Array.from({ length: 500 }, (_, i): TreeEntry => [
      `stl/part${i}.stl`,
      9,
    ]),
  ];

  it("aiFiles() is small and gives the same evidence", () => {
    const kept = aiFiles(tree);
    expect(kept.map(([p]) => p)).toEqual([
      "policies/model_rough.onnx",
      "policies/model_84.onnx",
      "src/yolo_processor.py",
    ]);
    expect(aiEvidence(input({ tree: kept }))).toEqual(
      aiEvidence(input({ tree })),
    );
    expect(aiFiles(null)).toEqual([]);
  });
});
