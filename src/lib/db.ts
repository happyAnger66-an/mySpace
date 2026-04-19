import fs from "fs";
import path from "path";

const dbPath =
  process.env.DATABASE_PATH ||
  path.join(process.cwd(), "data", "views.sqlite");

let cached: import("better-sqlite3").Database | null | "unavailable" = null;

function getDatabase(): import("better-sqlite3").Database | null {
  if (cached === "unavailable") return null;
  if (cached) return cached;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Database = require("better-sqlite3") as typeof import("better-sqlite3");
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const db = new Database(dbPath);
    db.exec(
      `CREATE TABLE IF NOT EXISTS views (
        post_id TEXT PRIMARY KEY NOT NULL,
        count INTEGER NOT NULL DEFAULT 0
      )`,
    );
    cached = db;
    return db;
  } catch {
    cached = "unavailable";
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[db] better-sqlite3 不可用；访问量将显示为 0。请执行: npm rebuild better-sqlite3",
      );
    }
    return null;
  }
}

export function getViewCount(postId: string): number {
  const db = getDatabase();
  if (!db) return 0;
  const row = db
    .prepare("SELECT count FROM views WHERE post_id = ?")
    .get(postId) as { count: number } | undefined;
  return row?.count ?? 0;
}

export function incrementView(postId: string): number {
  const db = getDatabase();
  if (!db) {
    throw new Error("数据库不可用（better-sqlite3 未正确编译）");
  }
  db.prepare(
    `INSERT INTO views (post_id, count) VALUES (?, 1)
     ON CONFLICT(post_id) DO UPDATE SET count = count + 1`,
  ).run(postId);
  const row = db
    .prepare("SELECT count FROM views WHERE post_id = ?")
    .get(postId) as { count: number };
  return row.count;
}
