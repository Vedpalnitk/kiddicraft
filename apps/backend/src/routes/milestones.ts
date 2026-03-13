import { FastifyInstance } from "fastify";
import { db } from "../db.js";
import { milestones } from "../schema.js";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function milestoneRoutes(app: FastifyInstance) {
  // GET milestones for a child
  app.get<{ Params: { childId: string } }>("/api/children/:childId/milestones", async (req) => {
    return db.select().from(milestones).where(eq(milestones.childId, req.params.childId)).orderBy(desc(milestones.date)).all();
  });

  // POST create milestone
  app.post<{ Params: { childId: string }; Body: { date: string; title: string; description?: string; category: string; icon?: string } }>(
    "/api/children/:childId/milestones",
    async (req) => {
      const id = nanoid();
      const record = { id, childId: req.params.childId, ...req.body };
      db.insert(milestones).values(record).run();
      return record;
    }
  );

  // PATCH update milestone
  app.patch<{ Params: { id: string }; Body: { date?: string; title?: string; description?: string; category?: string; icon?: string } }>(
    "/api/milestones/:id",
    async (req) => {
      db.update(milestones).set(req.body).where(eq(milestones.id, req.params.id)).run();
      return { id: req.params.id, ...req.body };
    }
  );

  // DELETE milestone
  app.delete<{ Params: { id: string } }>("/api/milestones/:id", async (req) => {
    db.delete(milestones).where(eq(milestones.id, req.params.id)).run();
    return { success: true };
  });
}
