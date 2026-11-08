// Robots whose 3D model is held back after a check by eye: the model in
// their repository is not the robot (the owner, 2026-11-08: Bambot's is a
// Unitree G1 bundled with its website). Their page shows no 3D viewer and
// Robotheca makes no render of it. Matched by repository, never by slug.

export const HELD_MODELS: Readonly<Record<string, string>> = {
  "https://github.com/timqian/bambot":
    "Its model, website/public/URDFs/unitree-g1/g1_23dof.urdf, is a Unitree G1, not Bambot (checked by eye, 2026-11-08).",
  "https://github.com/liyiteng/AlohaMini":
    "Its model, AlohaMini1/simulation/src/Aloha/urdf/Aloha.urdf, is AlohaMini1, the earlier generation (its README, 2026-11-08).",
  "https://github.com/loongOpen/MiniLoong":
    "Its model, 训练代码/OmniBotCtrl/resources/tinymal/urdf/real.urdf, is a quadruped from its training code, not the RL Boy humanoid (its README, 2026-11-08).",
};

/** Why a robot's 3D model is held back, or null. */
export function heldModel(sourceRepo: string): string | null {
  return HELD_MODELS[sourceRepo.replace(/\/+$/, "")] ?? null;
}
