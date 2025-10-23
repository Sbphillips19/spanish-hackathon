import { config as loadEnv } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const workspaceRoot = path.resolve(__dirname, "../../..");

const ENV_FILES = [".env.local", ".env"];

for (const envFile of ENV_FILES) {
  loadEnv({ path: path.join(workspaceRoot, envFile), override: false });
}

export const DATA_ROOT = process.env.DATA_ROOT
  ? path.resolve(workspaceRoot, process.env.DATA_ROOT)
  : path.join(workspaceRoot, "data");

export const RAW_DATA_DIR = path.join(DATA_ROOT, "raw");
export const PROCESSED_DATA_DIR = path.join(DATA_ROOT, "processed");
export const REPORTS_DIR = path.join(DATA_ROOT, "reports");

export const TARGET_VERB_COUNT = Number(process.env.TARGET_VERB_COUNT ?? 10000);
export const PILOT_SAMPLE_SIZE = Number(process.env.PILOT_SAMPLE_SIZE ?? 200);
export const DEFAULT_CONCURRENCY = Number(process.env.PQUEUE_CONCURRENCY ?? 12);

export const WIKTEXTRACT_URL =
  process.env.WIKTEXTRACT_URL ??
  "https://kaikki.org/dictionary/Spanish/kaikki.org-dictionary-Spanish-lemmas.jsonl.gz";

export const WIKTEXTRACT_LICENSE = {
  name: "CC BY-SA 3.0",
  url: "https://creativecommons.org/licenses/by-sa/3.0/",
  attribution: "Wiktionary contributors via Wiktextract (kaikki.org)",
};

export const UNIMORPH_URL =
  process.env.UNIMORPH_URL ??
  "https://raw.githubusercontent.com/unimorph/spanish/master/spa";

export const UNIMORPH_LICENSE = {
  name: "CC BY-SA 3.0",
  url: "https://creativecommons.org/licenses/by-sa/3.0/",
  attribution: "UniMorph Project",
};

export const OPENAI_COMPLETION_MODEL =
  process.env.OPENAI_COMPLETION_MODEL ?? "gpt-5-chat";

export const OPENAI_AUDIT_MODEL =
  process.env.OPENAI_AUDIT_MODEL ?? process.env.OPENAI_COMPLETION_MODEL ?? "gpt-5-chat";

export const OPENAI_TEMPERATURE = Number(process.env.OPENAI_TEMPERATURE ?? 0);

export const SCRIPT_METADATA_PATH = path.join(PROCESSED_DATA_DIR, "metadata.json");

export const WORKSPACE_ROOT = workspaceRoot;
