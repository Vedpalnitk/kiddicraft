import Fastify from "fastify";
import cors from "@fastify/cors";
import { db } from "./db.js";
import { children, growthRecords, schoolReports, artworks, milestones } from "./schema.js";
import { sql } from "drizzle-orm";
import { childrenRoutes } from "./routes/children.js";
import { growthRoutes } from "./routes/growth.js";
import { schoolRoutes } from "./routes/school.js";
import { artRoutes } from "./routes/art.js";
import { milestoneRoutes } from "./routes/milestones.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: ["http://localhost:6002"], credentials: true });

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
  subject TEXT,
  teacher_notes TEXT,
  achievements TEXT
)`);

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

// Register routes
await app.register(childrenRoutes);
await app.register(growthRoutes);
await app.register(schoolRoutes);
await app.register(artRoutes);
await app.register(milestoneRoutes);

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
