import { FastifyInstance } from "fastify";
import { db } from "../db.js";
import { schoolReports } from "../schema.js";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function schoolRoutes(app: FastifyInstance) {
  // GET school reports for a child
  app.get<{ Params: { childId: string } }>("/api/children/:childId/school", async (req) => {
    const reports = db.select().from(schoolReports).where(eq(schoolReports.childId, req.params.childId)).orderBy(desc(schoolReports.date)).all();
    return reports.map((r) => ({ ...r, achievements: r.achievements ? JSON.parse(r.achievements) : [] }));
  });

  // POST create school report
  app.post<{ Params: { childId: string }; Body: { date: string; title: string; grade?: string; subject?: string; teacherNotes?: string; achievements?: string[] } }>(
    "/api/children/:childId/school",
    async (req) => {
      const id = nanoid();
      const { achievements, ...rest } = req.body;
      const record = { id, childId: req.params.childId, ...rest, achievements: achievements ? JSON.stringify(achievements) : null };
      db.insert(schoolReports).values(record).run();
      return { id, childId: req.params.childId, ...req.body };
    }
  );

  // DELETE school report
  app.delete<{ Params: { id: string } }>("/api/school/:id", async (req) => {
    db.delete(schoolReports).where(eq(schoolReports.id, req.params.id)).run();
    return { success: true };
  });
}
