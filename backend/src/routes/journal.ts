import { FastifyInstance } from "fastify";
import { db } from "../db.js";
import { journalEntries } from "../schema.js";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function journalRoutes(app: FastifyInstance) {
  // GET journal entries for a child
  app.get<{ Params: { childId: string } }>("/api/children/:childId/journal", async (req) => {
    return db.select().from(journalEntries).where(eq(journalEntries.childId, req.params.childId)).orderBy(desc(journalEntries.date)).all();
  });

  // POST create journal entry
  app.post<{ Params: { childId: string }; Body: { date: string; title: string; content?: string; mood?: string; folder?: string } }>(
    "/api/children/:childId/journal",
    async (req) => {
      const id = nanoid();
      const record = { id, childId: req.params.childId, ...req.body };
      db.insert(journalEntries).values(record).run();
      return record;
    }
  );

  // PATCH update journal entry
  app.patch<{ Params: { id: string }; Body: { date?: string; title?: string; content?: string; mood?: string; folder?: string } }>(
    "/api/journal/:id",
    async (req) => {
      db.update(journalEntries).set(req.body).where(eq(journalEntries.id, req.params.id)).run();
      return { id: req.params.id, ...req.body };
    }
  );

  // DELETE journal entry
  app.delete<{ Params: { id: string } }>("/api/journal/:id", async (req) => {
    db.delete(journalEntries).where(eq(journalEntries.id, req.params.id)).run();
    return { success: true };
  });
}
