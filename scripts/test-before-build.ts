// Runs the tests as part of a build where their screenshots can match, and says so where they are skipped
import { spawnSync } from "node:child_process";

const BASELINE_PLATFORM = "darwin";

if (process.platform !== BASELINE_PLATFORM) {
  console.log(
    `Tests skipped: the screenshot baselines are for ${BASELINE_PLATFORM}, and this is ${process.platform}.`,
  );
  process.exit(0);
}

const { status } = spawnSync("npm", ["test"], { stdio: "inherit" });
process.exit(status ?? 1);
