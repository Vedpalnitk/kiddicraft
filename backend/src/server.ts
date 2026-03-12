import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import { db, sqlite } from "./db.js";
import { children, growthRecords, schoolReports, artworks, milestones, journalEntries, reminders, users } from "./schema.js";
import { sql } from "drizzle-orm";
import { authRoutes } from "./routes/auth.js";
import { childrenRoutes } from "./routes/children.js";
import { growthRoutes } from "./routes/growth.js";
import { schoolRoutes } from "./routes/school.js";
import { artRoutes } from "./routes/art.js";
import { milestoneRoutes } from "./routes/milestones.js";
import { journalRoutes } from "./routes/journal.js";
import { reminderRoutes } from "./routes/reminders.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: ["http://localhost:6002"], credentials: true, methods: ["GET","HEAD","POST","PUT","PATCH","DELETE","OPTIONS"] });
await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024 } });

// Create tables if they don't exist
db.run(sql`CREATE TABLE IF NOT EXISTS children (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  nickname TEXT,
  birth_date TEXT NOT NULL,
  avatar TEXT,
  favorite_color TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`);

db.run(sql`CREATE TABLE IF NOT EXISTS growth_records (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  date TEXT NOT NULL,
  height REAL NOT NULL,
  weight REAL NOT NULL,
  notes TEXT
)`);

db.run(sql`CREATE TABLE IF NOT EXISTS school_reports (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  grade TEXT,
  percentile REAL,
  subject TEXT,
  teacher_notes TEXT,
  achievements TEXT,
  document_url TEXT,
  document_name TEXT
)`);

// Add new columns if table already exists (safe static SQL, no user input)
try { sqlite.prepare("ALTER TABLE school_reports ADD COLUMN percentile REAL").run(); } catch {}
try { sqlite.prepare("ALTER TABLE school_reports ADD COLUMN document_url TEXT").run(); } catch {}
try { sqlite.prepare("ALTER TABLE school_reports ADD COLUMN document_name TEXT").run(); } catch {}
try { sqlite.prepare("ALTER TABLE school_reports ADD COLUMN folder TEXT").run(); } catch {}
try { sqlite.prepare("ALTER TABLE artworks ADD COLUMN folder TEXT").run(); } catch {}
try { sqlite.prepare("ALTER TABLE milestones ADD COLUMN folder TEXT").run(); } catch {}

db.run(sql`CREATE TABLE IF NOT EXISTS artworks (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  category TEXT NOT NULL
)`);

db.run(sql`CREATE TABLE IF NOT EXISTS milestones (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  icon TEXT
)`);

db.run(sql`CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  mood TEXT,
  folder TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`);

db.run(sql`CREATE TABLE IF NOT EXISTS reminders (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id),
  title TEXT NOT NULL,
  description TEXT,
  due_date TEXT NOT NULL,
  category TEXT,
  completed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`);

db.run(sql`CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`);

// Register routes
await app.register(authRoutes);
await app.register(childrenRoutes);
await app.register(growthRoutes);
await app.register(schoolRoutes);
await app.register(artRoutes);
await app.register(milestoneRoutes);
await app.register(journalRoutes);
await app.register(reminderRoutes);

// Health check
app.get("/api/health", async () => ({ status: "ok", timestamp: new Date().toISOString() }));

// Start
try {
  await app.listen({ port: 6001, host: "0.0.0.0" });
  console.log("KiddiCraft backend running on http://localhost:6001");
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
