import { createWriteStream, existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import readline from "node:readline";
import type { Readable } from "node:stream";
import path from "node:path";

import { logger } from "./logger";

export async function ensureDir(dirPath: string) {
  await mkdir(dirPath, { recursive: true });
}

export async function writeJsonLines<T>(
  filePath: string,
  records: AsyncIterable<T> | Iterable<T>
) {
  await ensureDir(path.dirname(filePath));
  const stream = createWriteStream(filePath, { encoding: "utf8" });

  try {
    for await (const record of records) {
      const json = JSON.stringify(record);
      stream.write(`${json}\n`);
    }
  } finally {
    stream.end();
  }
}

export async function readJsonLines<T>(filePath: string): Promise<T[]> {
  const content = await readFile(filePath, "utf8");
  return content
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as T);
}

export async function writeJson<T>(filePath: string, data: T) {
  await ensureDir(path.dirname(filePath));
  await writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

export const fileExists = (filePath: string) => existsSync(filePath);

export async function streamToFile(stream: Readable, filePath: string) {
  await ensureDir(path.dirname(filePath));
  const destination = createWriteStream(filePath);
  await pipeline(stream, destination);
}

export async function streamJsonLines<T>(
  stream: Readable,
  onLine: (value: T) => Promise<void> | void
) {
  const rl = readline.createInterface({
    input: stream,
    crlfDelay: Infinity,
  });

  for await (const line of rl) {
    if (!line.trim().length) continue;
    try {
      const parsed = JSON.parse(line) as T;
      await onLine(parsed);
    } catch (error) {
      logger.warn(`Failed to parse line: ${(error as Error).message}`);
    }
  }
}
