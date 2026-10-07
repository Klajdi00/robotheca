import { type PerspectiveCamera, Spherical, Vector3 } from "three";
import type { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Keyboard for a focusable 3D view (the viewer and the simulator): arrows
// turn, Shift + arrows pan, + and − zoom. Returns whether the key was used.

export function orbitKey(
  e: KeyboardEvent,
  camera: PerspectiveCamera,
  controls: OrbitControls,
): boolean {
  const offset = camera.position.clone().sub(controls.target);
  const step = 0.12;
  if (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "_") {
    const factor = e.key === "+" || e.key === "=" ? 0.85 : 1 / 0.85;
    const length = Math.min(
      controls.maxDistance,
      Math.max(controls.minDistance, offset.length() * factor),
    );
    offset.setLength(length);
  } else if (e.key.startsWith("Arrow") && e.shiftKey) {
    const right = new Vector3().setFromMatrixColumn(camera.matrix, 0);
    const up = new Vector3().setFromMatrixColumn(camera.matrix, 1);
    const amount = offset.length() * 0.06;
    const move = new Vector3();
    if (e.key === "ArrowLeft") move.addScaledVector(right, -amount);
    if (e.key === "ArrowRight") move.addScaledVector(right, amount);
    if (e.key === "ArrowUp") move.addScaledVector(up, amount);
    if (e.key === "ArrowDown") move.addScaledVector(up, -amount);
    controls.target.add(move);
    camera.position.add(move);
  } else if (e.key.startsWith("Arrow")) {
    const s = new Spherical().setFromVector3(offset);
    if (e.key === "ArrowLeft") s.theta -= step;
    if (e.key === "ArrowRight") s.theta += step;
    if (e.key === "ArrowUp") s.phi = Math.max(0.05, s.phi - step);
    if (e.key === "ArrowDown") s.phi = Math.min(Math.PI - 0.05, s.phi + step);
    offset.setFromSpherical(s);
  } else {
    return false;
  }
  e.preventDefault();
  camera.position.copy(controls.target).add(offset);
  controls.update();
  return true;
}
