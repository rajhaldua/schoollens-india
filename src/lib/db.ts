import { promises as fs } from "node:fs";
import path from "node:path";
import { INITIAL_SEED_DATA } from "./seed-data";
import type { DatabaseState } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "schoollens-db.json");

export async function readDb(): Promise<DatabaseState> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw) as DatabaseState;
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(INITIAL_SEED_DATA, null, 2), "utf-8");
    return INITIAL_SEED_DATA;
  }
}

export async function writeDb(state: DatabaseState): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(state, null, 2), "utf-8");
}

export { formatINR } from "./format";
