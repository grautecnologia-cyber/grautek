import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "path";
import fs from "fs";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "grautek.db");

let sqlite: Database.Database;
try {
  sqlite = new Database(dbPath);
  sqlite.pragma("foreign_keys = ON");
  console.log(`Database connected: ${dbPath}`);
} catch (err) {
  console.error(`Failed to connect to database at ${dbPath}:`, err);
  process.exit(1);
}

export const db = drizzle(sqlite);
