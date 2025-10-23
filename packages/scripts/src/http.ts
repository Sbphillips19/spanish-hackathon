import axios from "axios";
import { createGunzip } from "node:zlib";
import type { Readable } from "node:stream";
import { logger } from "./logger";

export async function fetchStream(url: string): Promise<Readable> {
  logger.info(`Fetching ${url}`);
  const response = await axios.get<Readable>(url, {
    responseType: "stream",
    maxRedirects: 2,
    headers: {
      "User-Agent": "spanish-paradigms/0.1 (+https://github.com/)",
    },
  });
  return response.data;
}

export async function fetchAndDecompress(url: string): Promise<Readable> {
  const stream = await fetchStream(url);
  const unzip = createGunzip();
  stream.pipe(unzip);
  return unzip;
}
