import { neon } from "@neondatabase/serverless";
export async function database() {
  if (!process.env.DATABASE_URL) return null;
  return neon(process.env.DATABASE_URL);
}
export const schemaSQL = `CREATE TABLE IF NOT EXISTS scenarios (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, owner TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), payload JSONB NOT NULL
);`;
