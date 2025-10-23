import { spawn } from "node:child_process";
import path from "node:path";

import { logger } from "./logger";

const steps = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
];

async function runStep(step: string) {
  return new Promise<void>((resolve, reject) => {
    logger.info(`Running script ${step}...`);
    const child = spawn("npm", ["run", step], {
      cwd: path.resolve(__dirname, ".."),
      stdio: "inherit",
      env: process.env,
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Step ${step} exited with code ${code}`));
      }
    });
  });
}

async function main() {
  for (const step of steps) {
    await runStep(step);
  }

  logger.info("Pilot pipeline complete. Review output in the data directory.");
}

main().catch((error) => {
  logger.error(`Pilot pipeline failed: ${(error as Error).stack ?? error}`);
  process.exitCode = 1;
});
