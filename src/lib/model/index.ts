// 3D models: URDF reading, mesh resolution, STL parsing (STEP: ./step, in the
// worker child only) and the stored glTF
// preview (docs/ARCHITECTURE.md §4). Used at seed/import time, on the server.

export {
  isStepPath,
  isStepPlan,
  type LeftOutStep,
  MAX_CONVERT_BYTES,
  MAX_FILE_BYTES,
  MAX_STEP_FILE_BYTES,
  type ModelFile,
  type ModelPlan,
  planPartsModel,
  planStepModel,
  planUrdfModel,
  previewAllowed,
  stepFilesLeftOut,
  stepPointerPaths,
} from "./plan";
export {
  buildPreviewGlb,
  CONVERTER_VERSION,
  type PreviewInput,
  type PreviewSource,
  rpyToQuaternion,
} from "./preview";
export { resolveMeshRef } from "./resolve";
export { parseStl, StlError } from "./stl";
export { parseUrdf, type Urdf, UrdfError } from "./urdf";
export {
  formatBytes,
  linkBom,
  meshBom,
  ORIGINALS_VIEWER_LIMIT,
  type ViewerBomLine,
  type ViewerMode,
  type ViewerModel,
  viewerModel,
} from "./viewer";
