// A creator asked us not to store a 3D preview of their robot.
// Usage:
//   npm run preview:opt-out -- <slug>          delete the preview; the viewer uses the original files
//   npm run preview:opt-out -- <slug> --undo   allow a preview again (rebuilt by the next seed/import)

import "dotenv/config";
import { setPreviewOptOut } from "../src/lib/ingest/opt-out";

async function main() {
  const [slug, flag] = process.argv.slice(2);
  if (!slug || (flag && flag !== "--undo")) {
    console.error("Usage: npm run preview:opt-out -- <slug> [--undo]");
    return 2;
  }
  const undo = flag === "--undo";
  const { prisma } = await import("../src/lib/prisma-client");
  try {
    const robot = await setPreviewOptOut(prisma, slug, !undo);
    if (!robot) {
      console.error(`No robot with the slug "${slug}".`);
      return 1;
    }
    console.log(
      undo
        ? `${robot.name}: previews allowed again. Run the seed or import to rebuild it.`
        : `${robot.name}: preview deleted; the viewer now uses the original files from GitHub.`,
    );
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then((code) => process.exit(code));
