import { FastifyInstance } from "fastify";
import { db } from "../db.js";
import { children, growthRecords, schoolReports, artworks, milestones } from "../schema.js";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function childrenRoutes(app: FastifyInstance) {
  // GET all children
  app.get("/api/children", async () => {
    return db.select().from(children).all();
  });

  // GET single child with all data
  app.get<{ Params: { id: string } }>("/api/children/:id", async (req, reply) => {
    const child = db.select().from(children).where(eq(children.id, req.params.id)).get();
    if (!child) return reply.code(404).send({ error: "Child not found" });

    const records = db.select().from(growthRecords).where(eq(growthRecords.childId, req.params.id)).orderBy(desc(growthRecords.date)).all();
    const reports = db.select().from(schoolReports).where(eq(schoolReports.childId, req.params.id)).orderBy(desc(schoolReports.date)).all();
    const arts = db.select().from(artworks).where(eq(artworks.childId, req.params.id)).orderBy(desc(artworks.date)).all();
    const stones = db.select().from(milestones).where(eq(milestones.childId, req.params.id)).orderBy(desc(milestones.date)).all();

    return {
      ...child,
      growthRecords: records,
      schoolReports: reports.map((r) => ({ ...r, achievements: r.achievements ? JSON.parse(r.achievements) : [] })),
      artworks: arts,
      milestones: stones,
    };
  });

  // POST create child
  app.post<{ Body: { name: string; nickname?: string; birthDate: string; avatar?: string; favoriteColor?: string } }>(
    "/api/children",
    async (req) => {
      const id = nanoid();
      const child = { id, ...req.body, createdAt: new Date().toISOString() };
      db.insert(children).values(child).run();
      return child;
    }
  );

  // PATCH update child
  app.patch<{ Params: { id: string }; Body: Partial<{ name: string; nickname: string; birthDate: string; avatar: string; favoriteColor: string }> }>(
    "/api/children/:id",
    async (req, reply) => {
      const existing = db.select().from(children).where(eq(children.id, req.params.id)).get();
      if (!existing) return reply.code(404).send({ error: "Child not found" });
      db.update(children).set(req.body).where(eq(children.id, req.params.id)).run();
      return { ...existing, ...req.body };
    }
  );

  // DELETE child (cascades to all records)
  app.delete<{ Params: { id: string } }>("/api/children/:id", async (req) => {
    // Manual cascade since SQLite FK cascade requires pragma
    db.delete(growthRecords).where(eq(growthRecords.childId, req.params.id)).run();
    db.delete(schoolReports).where(eq(schoolReports.childId, req.params.id)).run();
    db.delete(artworks).where(eq(artworks.childId, req.params.id)).run();
    db.delete(milestones).where(eq(milestones.childId, req.params.id)).run();
    db.delete(children).where(eq(children.id, req.params.id)).run();
    return { success: true };
  });
}
