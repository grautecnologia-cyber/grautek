import { neon, NeonQueryFunction } from "@neondatabase/serverless";
import { drizzle, NeonHttpDatabase } from "drizzle-orm/neon-http";

let sql: NeonQueryFunction<false, false>;
let db: NeonHttpDatabase;
let initError: Error | null = null;
let lastRuntimeError: Error | null = null;
let lastRuntimeErrorTime: number = 0;
const RUNTIME_ERROR_TTL_MS = 30000; // Consider runtime errors stale after 30s

try {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL não definida");
  }
  sql = neon(process.env.DATABASE_URL);
  db = drizzle(sql);
} catch (error) {
  initError = error instanceof Error ? error : new Error(String(error));
  console.error("Erro ao conectar ao banco de dados:", initError.message);
  sql = (() => { throw initError; }) as any;
  db = new Proxy({} as NeonHttpDatabase, {
    get() {
      throw initError;
    }
  });
}

export function isDatabaseAvailable(): boolean {
  if (initError !== null) return false;
  if (lastRuntimeError !== null) {
    const age = Date.now() - lastRuntimeErrorTime;
    if (age < RUNTIME_ERROR_TTL_MS) {
      return false;
    }
    lastRuntimeError = null;
  }
  return true;
}

export function getDatabaseError(): Error | null {
  if (initError) return initError;
  if (lastRuntimeError && (Date.now() - lastRuntimeErrorTime) < RUNTIME_ERROR_TTL_MS) {
    return lastRuntimeError;
  }
  return null;
}

export function reportDatabaseError(error: Error): void {
  lastRuntimeError = error;
  lastRuntimeErrorTime = Date.now();
  console.error("Database runtime error recorded:", error.message);
}

export function clearDatabaseError(): void {
  lastRuntimeError = null;
  lastRuntimeErrorTime = 0;
}

export { sql, db };
