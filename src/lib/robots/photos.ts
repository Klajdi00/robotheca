import { previewAllowed } from "@/lib/model/plan";
import { listKey } from "./folder";
import type { RobotYaml } from "@/lib/robot-yaml";
import { fileUrl, rawUrl } from "./links";
import { photoLicense } from "./photo-licenses";
import { noDerivatives, robothecaRender } from "./robotheca-renders";

// Which repository files may be shown as a robot's photo: raster images only.
// SVG is never one (it can carry scripts); next.config.ts also keeps the
// image optimizer from serving SVG, even under another extension
// (docs/SECURITY.md §1.4).

const PHOTO = /\.(jpe?g|png|webp|gif)$/i;

export function isPhotoPath(path: string): boolean {
  return PHOTO.test(path) && !/\.svgz?$/i.test(path);
}

/** The largest photo a robot may have. */
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
/**
 * The largest animated GIF: pages show it as a light looping video
 * (src/lib/media/photo-video.ts). Some creators' only real footage of
 * their robot is a GIF over 5 MB (Roboto Origin, Physical Ant, 2026-10-30).
 */
export const MAX_GIF_PHOTO_BYTES = 25 * 1024 * 1024;

export function photoTooLarge(path: string, bytes: number): boolean {
  return bytes > (/\.gif$/i.test(path) ? MAX_GIF_PHOTO_BYTES : MAX_PHOTO_BYTES);
}

// Pictures whose names say they are not a photo (or a 3D render) of the
// robot (2026-10-14: sesame-robot showed a line drawing named
// "sesame-topdown", others a logo, a schematic, a QR code, a Unity texture or
// a page of a library's documentation). Names and folders only: nothing is
// downloaded, so this costs nothing when a page is rendered.

/** Lower-case words, camelCase split: "WiringPower" → "wiring-power". */
export function pathWords(path: string): string {
  return path.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
}

/** Distinctive strings, wherever they appear in a file or folder name. */
const NOT_A_PHOTO_TEXT =
  /qrcode|favicon|screenshot|snipaste|schematic|diagram|pinout|flowchart|wiring|top[-_ ]?down|albedo|texture|star-history|logo|pcb[-_ ]?2d|2d[-_ ]?pcb|datasheet|length|system[-_ ]?(overview|arch|diagram|design|block)|arch[ie]te[a-z]*/;

/** Whole words (letters on neither side) in a file or folder name. */
const NOT_A_PHOTO_WORD = new RegExp(
  "(?<![a-z])(?:" +
    [
      // Graphics, not pictures of the robot.
      "icons?",
      "badges?",
      "banners?",
      "backgrounds?",
      "gradient",
      "sprites?",
      "launcher",
      "uv",
      "ao",
      "metall?ic",
      "roughness",
      // Contacts and donations: QR codes, mostly.
      "qr",
      // Not WeChat's own photo exports ("WechatIMG12.jpeg").
      "wechat(?![-_ ]?img)",
      "weixin",
      "wx",
      "donate",
      "donation",
      "pay",
      "alipay",
      "sponsor",
      // Screens of programs.
      "screens?",
      "capture",
      "ui",
      "gui",
      "hmi",
      "apps?",
      "interfaces?",
      // Drawings, plans and charts.
      "sch",
      "circuits?",
      "flow",
      "workflow",
      "pipeline",
      "topology",
      "topo",
      "arch",
      "layout",
      "gerber",
      "silkscreen",
      "plots?",
      "charts?",
      "graphs?",
      "curves?",
      "analysis",
      "results?",
      "kinematics?",
      "simulink",
      "kalman",
      "pid",
      "formulas?",
      "equations?",
      "spreadsheets?",
      "specs?",
      "specification",
      "draw",
      "drawings?",
      "sketch(?:es)?",
      "blueprints?",
      "dimensions?",
      "dims?",
      "size",
    ].join("|") +
    ")(?![a-z])",
);

/**
 * The same in Chinese (no spaces between words: anywhere in a name). Not
 * 架构 after 机: "无人机架构" is a drone's frame (机架), not an architecture.
 */
const NOT_A_PHOTO_ZH =
  /原理|接线|线路|电路|布线|走线|框图|流程|(?<!机)架构|拓扑|示意|结构图|尺寸|[直内外]径|剖面|剖视|方向|参考|丝印|引脚|管脚|封装|二维码|(qq|微信|交流|技术|粉丝)群|群(号|聊)|公众号|捐赠|赞赏|打赏|截图|捕获|界面|曲线|公式|算法|参数|表格|草图|构思|图纸|三视图|工程图|仿真|上位机|抖音|小红书|微博|b站/;

/**
 * Folders that hold other projects' files (libraries, build output) or
 * program resources (Unity, Android, iOS): their pictures are never the
 * robot's. Not "build" or "install": a hardware project's build/ folder
 * may well hold photos of the build.
 */
const NOT_A_PHOTO_FOLDER =
  /^(lib|libs|library|libraries|vendors?|third|third[-_ ]?party|thirdparty|3rd[-_ ]?party|external|middlewares?|node_modules|site-packages|_internal|dist|build_isolated|devel|\.pio|packages|textures|materials|prefabs|sprites|plugins|mipmap(-[\w]+)?|drawable(-[\w]+)?|[\w-]*\.xcassets|_htmresc|html|sample_data|mpl-data|icons?|logos?|badges?|cache)$/i;

/**
 * Whether a repository picture is, by its name or its folder, something
 * other than a photo or render of the robot: a logo, a diagram, a
 * schematic, a chart, a screen of a program, a QR code, a texture, or a
 * picture from a library bundled in the repository.
 */
export function notAPhoto(path: string): boolean {
  const parts = path.split("/");
  if (parts.slice(0, -1).some((folder) => NOT_A_PHOTO_FOLDER.test(folder)))
    return true;
  const words = pathWords(path.replace(/\.[a-z0-9]+$/i, ""));
  return (
    NOT_A_PHOTO_TEXT.test(words) ||
    NOT_A_PHOTO_WORD.test(words) ||
    NOT_A_PHOTO_ZH.test(words) ||
    // QQ groups (QR codes), but not QQ's own photo exports ("QQ图片…").
    /(?<![a-z])qq(?![a-z]|图片)/.test(words)
  );
}

/**
 * Stored "photos" that are 3D renders, not photos (the owner, 2026-10-29:
 * "label it clearly as a 3D render (not a photo) wherever it appears"),
 * by repository and file: a render is shown only when the repository has
 * no real photo of the robot (docs/photos/).
 */
const RENDERS: Array<{ repo: string; path: string }> = [
  // docs/photos/photo-fix-2026-10-29-floatingface.json
  {
    repo: "https://github.com/mrk-fox/FloatingFace",
    path: "pictures/full_fixed_render_2.png",
  },
  // The picture check of 2026-10-30 (docs/photos/photo-fix-2026-10-30.json):
  // repositories with no real photo of the robot, only a clean render.
  {
    repo: "https://github.com/makerspet/oomwoo",
    path: "assets/vacuum_model_top.webp",
  },
  {
    repo: "https://github.com/lshil00/Quadruped_robot",
    path: "README.assets/三维渲染图2.jpg",
  },
  {
    repo: "https://github.com/waodfi/Combat-Robot",
    path: "assets/hero_view.png",
  },
  {
    repo: "https://github.com/minhazislamnafi/HACK-FLY-32",
    path: "docs/Images/Drone_frame_full_assembly.png",
  },
  { repo: "https://github.com/kapalikkhanal/K2", path: "images/k2_robot.png" },
  {
    repo: "https://github.com/Jshulgach/Mini-Arm",
    path: "assets/assembly2_nocamera.jpg",
  },
  { repo: "https://github.com/manojeetc/Omnix", path: "imgs/render.png" },
  {
    repo: "https://github.com/patmakesapps/PROBE-LX-3",
    path: "docs/images/hero.png",
  },
  {
    repo: "https://github.com/MarkMakies/Roverling-Mk-II",
    path: "Code/Desktop/RovTop6.png",
  },
  {
    repo: "https://github.com/JunSotohigashi/stepping-balancer",
    path: "3D_design/Assy_2020-Jul-10_01-13-46PM-000_CustomizedView43924316332.png",
  },
  {
    repo: "https://github.com/ChristianMarzi/Tendon-Driven-Continuum-Robot",
    path: "images/tdcr.png",
  },
  {
    repo: "https://github.com/simplefoc/Arduino-FOC-balancer",
    path: "images/balancer_s.JPG",
  },
  { repo: "https://github.com/NavBotHub/D1", path: "d1-render.png" },
  {
    repo: "https://github.com/AlexanderJFDR/hexapod_robot",
    path: "readmeimage/六足机器人.png",
  },
  {
    repo: "https://github.com/buchbergerd/LibreRover",
    path: "docs/images/rover_cad_render.PNG",
  },
  {
    repo: "https://github.com/Yangtao123droid/SCARA_Parallel",
    path: "Docs/SCARA_Model.png",
  },
  {
    repo: "https://github.com/IWIN-FINS/FinsROV-An-Underwater-Camera-Based-Multi-Robot-Platform",
    path: "Structure/Images/7b80ec35-c6fb-4c0f-8c48-df3105a3505e.png",
  },
  {
    repo: "https://github.com/Enabotech/YAO",
    path: "docs/enabot_arm_r_perspect_b_800.JPG",
  },
  {
    repo: "https://github.com/Marcoss53/cenk-desktop-robot",
    path: "docs/images/hero.png",
  },
  {
    repo: "https://github.com/txp666/electronBot-docs",
    path: "static/img/electronBot.webp",
  },
  {
    repo: "https://github.com/swindonmakers/LogoBot",
    path: "hardware/images/LogoBot_view.png",
  },
  {
    repo: "https://github.com/yousseftamer-eng/Ratatouille_3_Micromouse",
    path: "CAD/Remi_3_CAD.png",
  },
  {
    repo: "https://github.com/smile-robotics-lab/SoftRafts",
    path: "CAD/softraft.png",
  },
  {
    repo: "https://github.com/little-red-rover/little-red-rover",
    path: "HARDWARE/assets/lrr_cad_top.png",
  },
  {
    repo: "https://github.com/surynek/RR1",
    path: "rev.1.5/Model/RR1_rev-1.5_model_002.png",
  },
];

/** Whether this file of this repository is a 3D render (RENDERS). */
export function isRender(repo: string, path: string): boolean {
  const key = repo.toLowerCase().replace(/\/$/, "");
  return RENDERS.some((r) => r.repo.toLowerCase() === key && r.path === path);
}

export interface Photo {
  src: string;
  alt: string;
  /** A 3D render, labelled as one wherever it is shown (RENDERS). */
  render: boolean;
  /** Credit line: the repository owner, the license, and the file. */
  credit: {
    owner: string | null;
    license: string;
    fileUrl: string;
    /** Its real authors, when not the repository owner (photo-licenses.ts). */
    author?: { name: string; url: string };
  };
  /** A render Robotheca made from the CAD files (robotheca-renders.ts). */
  byRobotheca?: { caption: string; linkText: string; sourceUrl: string };
}

function creditOf(
  robot: Parameters<typeof photoLicense>[0] & {
    sourceOwner: string | null;
    sourceRef: string;
  },
  path: string,
): Photo["credit"] {
  const license = photoLicense(robot, path);
  return license.author
    ? {
        owner: null,
        license: license.license,
        fileUrl: license.author.original,
        author: { name: license.author.name, url: license.author.url },
      }
    : {
        owner: robot.sourceOwner,
        license: license.license,
        fileUrl: fileUrl(robot, path),
      };
}

/** Who chose the photo: suggestions get Robotheca's automatic choice. */
type AddedVia = "SEED" | "OWNER" | "SUGGESTION";

/** The repository's photo of the robot, when it has one Robotheca may show. */
function photoPath(robot: {
  files: unknown;
  addedVia?: AddedVia;
}): string | null {
  const path = (robot.files as RobotYaml["files"] | null)?.images?.[0];
  // Never an SVG, even if one got into the database (docs/SECURITY.md §1.4).
  if (!path || !isPhotoPath(path)) return null;
  // The stored photo is shown whoever chose it. Suggestions' photos are
  // picked by rankPhotos, which leaves out what notAPhoto names; the ones
  // stored before were re-chosen and checked by eye on 2026-10-15
  // (docs/photos/photo-fix-2026-10-15.json), so a photo chosen by hand from
  // a folder with a misleading name is shown too.
  return path;
}

/**
 * Whether the repository has a photo Robotheca does not show: photos follow
 * the 3D preview rule (the owner, 2026-10-11): shown (and re-encoded by
 * Robotheca) only when the license allows commercial use and the creator
 * did not opt out; otherwise a neutral placeholder and a link to GitHub.
 */
export function photoWithheld(robot: {
  files: unknown;
  addedVia?: AddedVia;
  commercialUse: "YES" | "NO" | "UNKNOWN";
  previewOptOut: boolean;
}): boolean {
  return photoPath(robot) !== null && !previewAllowed(robot);
}

/**
 * Real photos or videos of the built robot that Robotheca does not show,
 * each checked by eye on 2026-10-30 (the owner: "A README photo you checked
 * by hand counts as proof for 'Ready to build', with a link to it"):
 * - "readme": an upload inside the README, not a file of the repository,
 *   so it is linked, never copied (docs/OWNER_QUEUE.md, item 17);
 * - "repository": a file whose license keeps it on GitHub. Those photos
 *   are not looked at otherwise: RAPID Hand's stored one turned out to be a
 *   headset app's screenshot.
 */
const CHECKED_BUILD_PHOTOS: Array<
  | { repo: string; where: "readme"; url: string }
  | { repo: string; where: "repository"; path: string }
  /** On the creators' own website (ExoMy's only footage, batch 10). */
  | { repo: string; where: "website"; url: string; video?: boolean }
> = [
  {
    repo: "https://github.com/AntoBrandi/Arduino-Bot",
    url: "https://github.com/user-attachments/assets/74157eb4-2f9c-4c7f-95d8-00c09da898f3",
    where: "readme",
  },
  {
    repo: "https://github.com/berkeley-humanoids/berkeley-humanoid-lite-arm",
    url: "https://github.com/user-attachments/assets/84104020-76b0-4cef-8ed8-7ea395ef2de8",
    where: "readme",
  },
  {
    repo: "https://github.com/ALwtg/Cute-Table-Pet",
    url: "https://github.com/user-attachments/assets/20685b7f-ca69-4a37-ab86-58e8c782d8ef",
    where: "readme",
  },
  {
    repo: "https://github.com/minhazislamnafi/HACK-FLY-32",
    url: "https://github.com/user-attachments/assets/be098dd2-32f8-47a0-a8e6-6cb3d9618ddf",
    where: "readme",
  },
  {
    repo: "https://github.com/NVIDIA-AI-IOT/jetracer",
    url: "https://user-images.githubusercontent.com/25759564/67250038-b1c22e00-f41e-11e9-82d2-bbb17526310b.jpg",
    where: "readme",
  },
  {
    repo: "https://github.com/makerspet/makerspet_loki",
    url: "https://github.com/makerspet/makerspet_loki/assets/143911662/9e3857b0-df87-4fda-9d94-bfc53fed399d",
    where: "readme",
  },
  {
    repo: "https://github.com/makerspet/makerspet_snoopy",
    url: "https://github.com/makerspet/makerspet_snoopy/assets/143911662/689842a7-321f-4944-9b04-38ad58f68a2c",
    where: "readme",
  },
  {
    repo: "https://github.com/Rhoban/microban",
    url: "https://github.com/user-attachments/assets/e7bc975c-ab70-4ce5-a882-225468f9ffff",
    where: "readme",
  },
  {
    repo: "https://github.com/apirrone/Open_Duck_Mini",
    url: "https://github.com/user-attachments/assets/2a407765-70ad-48dd-8a5d-488f82503716",
    where: "readme",
  },
  {
    repo: "https://github.com/dorianborian/penbot-mini",
    url: "https://github.com/user-attachments/assets/dda5b474-d050-449c-b7d1-ec6a3b3e0ea9",
    where: "readme",
  },
  {
    repo: "https://github.com/yousseftamer-eng/Ratatouille_3_Micromouse",
    url: "https://github.com/user-attachments/assets/68fd329b-e386-4ed5-91f8-458a0754965d",
    where: "readme",
  },
  {
    repo: "https://github.com/MarkMakies/Roverling-Mk-II",
    url: "https://github.com/MarkMakies/Roverling-Mk-II/assets/105891859/53bcc2d5-a095-483d-891b-787f3cfac39f",
    where: "readme",
  },
  {
    repo: "https://github.com/Misha999777/triangle",
    url: "https://github.com/user-attachments/assets/0581bb6a-d331-43c2-a018-158344336e4d",
    where: "readme",
  },
  {
    repo: "https://github.com/upkie/upkie",
    url: "https://github.com/upkie/upkie/assets/1189580/2fc5ee4a-81b0-425c-83df-558c7147cc59",
    where: "readme",
  },
  {
    repo: "https://github.com/Jerome-Graves/yertle",
    url: "https://user-images.githubusercontent.com/12387040/159661633-2cda4357-3ed2-483c-bc63-b13c3e34d269.gif",
    where: "readme",
  },
  {
    // The built hand on a robot arm, with labels; non-commercial license.
    repo: "https://github.com/SYSU-RoboticsLab/RAPID-Hand",
    path: "RapidTeleop/assets/images/leader_follower_1_00.png",
    where: "repository",
  },
  {
    // Three built robots; its design licence (non-commercial) keeps it on
    // GitHub (the owner's decision, 2026-10-30).
    repo: "https://github.com/hshi74/toddlerbot",
    path: "docs/_static/banner.png",
    where: "repository",
  },
  {
    // The rover driving on rocks; its repository holds no photo of it.
    repo: "https://github.com/esa-prl/ExoMy",
    url: "https://esa-prl.github.io/ExoMy/",
    where: "website",
    video: true,
  },
];

const checkedEntry = (repo: string) => {
  const key = repo.toLowerCase().replace(/\/$/, "");
  return CHECKED_BUILD_PHOTOS.find((p) => p.repo.toLowerCase() === key);
};

/**
 * A checked photo of the built robot that Robotheca links to and does not
 * show: the README upload, or the file at the pinned commit.
 */
export function checkedBuildPhoto(robot: {
  sourceRepo: string;
  sourceRef: string;
  folder?: string | null;
}): {
  url: string;
  where: "readme" | "repository" | "website";
  video?: boolean;
} | null {
  const found = checkedEntry(listKey(robot));
  if (!found) return null;
  if (found.where === "repository") {
    return { url: fileUrl(robot, found.path), where: "repository" };
  }
  return found.where === "website"
    ? { url: found.url, where: "website", ...(found.video && { video: true }) }
    : { url: found.url, where: "readme" };
}

/**
 * Whether there is a real photo or video of the robot built: "Ready to
 * build" needs one (the owner, 2026-10-30: "it's the proof that someone
 * built it"). The repository's photo counts when Robotheca shows it and it
 * is not a 3D render (the picture check); otherwise only a photo checked by
 * eye (CHECKED_BUILD_PHOTOS).
 */
export function hasBuildPhoto(robot: {
  files: unknown;
  addedVia?: AddedVia;
  sourceRepo: string;
  folder?: string | null;
  commercialUse: "YES" | "NO" | "UNKNOWN";
  previewOptOut: boolean;
}): boolean {
  const path = photoPath(robot);
  return (
    (path !== null &&
      previewAllowed(robot) &&
      !isRender(listKey(robot), path)) ||
    checkedEntry(listKey(robot)) !== undefined
  );
}

export function photoOf(robot: {
  name: string;
  files: unknown;
  addedVia?: AddedVia;
  sourceRepo: string;
  folder?: string | null;
  sourceRef: string;
  sourceOwner: string | null;
  hardwareLicense: string;
  commercialUse: "YES" | "NO" | "UNKNOWN";
  previewOptOut: boolean;
}): Photo | null {
  const path = photoPath(robot);
  if (!path || !previewAllowed(robot)) return renderByRobotheca(robot);
  const src = rawUrl(robot, path);
  if (!src) return null;
  const render = isRender(listKey(robot), path);
  return {
    src,
    alt: `${robot.name}, ${render ? "3D render" : "photo"} from its repository`,
    render,
    // Images in a repository are design documentation: the hardware
    // license, unless the creator gives the photo's folder its own
    // (photo-licenses.ts, 2026-10-25).
    credit: creditOf(robot, path),
  };
}

/**
 * A render Robotheca made from the CAD files, for a robot with no photo it
 * may show: only when its licence allows commercial use and derivatives.
 */
function renderByRobotheca(robot: {
  sourceRepo: string;
  folder?: string | null;
  hardwareLicense: string;
  commercialUse: "YES" | "NO" | "UNKNOWN";
  previewOptOut: boolean;
}): Photo | null {
  const made = robothecaRender(listKey(robot));
  if (!made || !previewAllowed(robot) || noDerivatives(robot.hardwareLicense))
    return null;
  return {
    src: made.src,
    alt: made.alt,
    render: true,
    credit: {
      owner: null,
      license: robot.hardwareLicense,
      fileUrl: made.sourceUrl,
    },
    byRobotheca: {
      caption: made.caption,
      linkText: made.linkText,
      sourceUrl: made.sourceUrl,
    },
  };
}
