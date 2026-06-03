import { Database } from "bun:sqlite";
import { homedir } from "os";
import { existsSync } from "fs";
import path from "path";

export interface TCCEntry {
  db_source: "system" | "user";
  service: string;
  client: string;
  client_type: number;
  auth_value: number;
  auth_reason: number;
  auth_version: number;
  flags: number | null;
  last_modified: number;
  indirect_object_identifier: string;
}

const QUERY = `
  SELECT service, client, client_type, auth_value, auth_reason,
         auth_version, flags, last_modified, indirect_object_identifier
  FROM access ORDER BY last_modified DESC
`;

function readDB(dbPath: string, source: "system" | "user"): TCCEntry[] {
  if (!existsSync(dbPath)) return [];
  try {
    const db = new Database(dbPath, { readonly: true });
    const rows = db.query(QUERY).all() as Omit<TCCEntry, "db_source">[];
    db.close();
    return rows.map((r) => ({ ...r, db_source: source }));
  } catch (e: any) {
    if (e.message?.includes("unable to open")) {
      console.log(
        `  Skipped ${source} DB (${dbPath}) — requires elevated permissions`
      );
      return [];
    }
    console.log(`  Warning: could not read ${source} DB: ${e.message}`);
    return [];
  }
}

export function readAllTCC(): TCCEntry[] {
  const home = homedir();
  const userDB = path.join(
    home,
    "Library/Application Support/com.apple.TCC/TCC.db"
  );
  const systemDB = "/Library/Application Support/com.apple.TCC/TCC.db";

  const entries = [
    ...readDB(userDB, "user"),
    ...readDB(systemDB, "system"),
  ];

  return entries.sort((a, b) => b.last_modified - a.last_modified);
}
