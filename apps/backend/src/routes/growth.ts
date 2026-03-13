import { FastifyInstance } from "fastify";
import { db } from "../db.js";
import { growthRecords } from "../schema.js";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function growthRoutes(app: FastifyInstance) {
  // GET growth records for a child
  app.get<{ Params: { childId: string } }>("/api/children/:childId/growth", async (req) => {
    return db.select().from(growthRecords).where(eq(growthRecords.childId, req.params.childId)).orderBy(desc(growthRecords.date)).all();
  });

  // POST create growth record
  app.post<{ Params: { childId: string }; Body: { date: string; height: number; weight: number; notes?: string } }>(
    "/api/children/:childId/growth",
    async (req) => {
      const id = nanoid();
      const record = { id, childId: req.params.childId, ...req.body };
      db.insert(growthRecords).values(record).run();
      return record;
    }
  );

  // PATCH update growth record
  app.patch<{ Params: { id: string }; Body: { date?: string; height?: number; weight?: number; notes?: string } }>(
    "/api/growth/:id",
    async (req) => {
      db.update(growthRecords).set(req.body).where(eq(growthRecords.id, req.params.id)).run();
      return { id: req.params.id, ...req.body };
    }
  );

  // DELETE growth record
  app.delete<{ Params: { id: string } }>("/api/growth/:id", async (req) => {
    db.delete(growthRecords).where(eq(growthRecords.id, req.params.id)).run();
    return { success: true };
  });
}
