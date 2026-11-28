/* RumahKu entry program.
   Job: hand the site in. Copy app/ and screenshots/ from this repository
   into the output directory, then write the dossier the kit library
   builds from those copied files. Nothing else is written.
   Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output. */

import { chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyTree(fromDir: string, toDir: string): number {
  mkdirSync(toDir, { recursive: true });
  chmodSync(toDir, 0o755);
  let copied = 0;
  for (const name of readdirSync(fromDir)) {
    const fromPath = join(fromDir, name);
    const toPath = join(toDir, name);
    const info = statSync(fromPath);
    if (info.isDirectory()) {
      copied += copyTree(fromPath, toPath);
    } else if (info.isFile()) {
      copyFileSync(fromPath, toPath);
      chmodSync(toPath, 0o644);
      copied += 1;
    }
  }
  return copied;
}

const appFiles = copyTree(join(repoRoot, "app"), join(outputDir, "app"));
const shotFiles = copyTree(join(repoRoot, "screenshots"), join(outputDir, "screenshots"));

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
const dossierPath = join(outputDir, "dossier.json");
writeFileSync(dossierPath, dossier);
chmodSync(dossierPath, 0o644);

if (!existsSync(join(outputDir, "app", "index.html"))) {
  throw new Error("app/index.html is missing from the output");
}
console.log("RumahKu handed in: " + appFiles + " app files, " + shotFiles + " screenshots, dossier " + dossier.length + " bytes -> " + outputDir);
