import { FastifyInstance } from "fastify";
import { db } from "../db.js";
import { reminders } from "../schema.js";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function reminderRoutes(app: FastifyInstance) {
  // GET reminders for a child
  app.get<{ Params: { childId: string } }>("/api/children/:childId/reminders", async (req) => {
    return db.select().from(reminders).where(eq(reminders.childId, req.params.childId)).orderBy(desc(reminders.dueDate)).all();
  });

  // POST create reminder
  app.post<{ Params: { childId: string }; Body: { title: string; description?: string; dueDate: string; category?: string; completed?: number } }>(
    "/api/children/:childId/reminders",
    async (req) => {
      const id = nanoid();
      const record = { id, childId: req.params.childId, completed: 0, ...req.body };
      db.insert(reminders).values(record).run();
      return record;
    }
  );

  // PATCH update reminder
  app.patch<{ Params: { id: string }; Body: { title?: string; description?: string; dueDate?: string; category?: string; completed?: number } }>(
    "/api/reminders/:id",
    async (req) => {
      db.update(reminders).set(req.body).where(eq(reminders.id, req.params.id)).run();
      return { id: req.params.id, ...req.body };
    }
  );

  // DELETE reminder
  app.delete<{ Params: { id: string } }>("/api/reminders/:id", async (req) => {
    db.delete(reminders).where(eq(reminders.id, req.params.id)).run();
    return { success: true };
  });
}
