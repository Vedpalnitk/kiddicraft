import { FastifyInstance } from "fastify";
import { db } from "../db.js";
import { artworks } from "../schema.js";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function artRoutes(app: FastifyInstance) {
  // GET artworks for a child
  app.get<{ Params: { childId: string } }>("/api/children/:childId/art", async (req) => {
    return db.select().from(artworks).where(eq(artworks.childId, req.params.childId)).orderBy(desc(artworks.date)).all();
  });

  // POST create artwork
  app.post<{ Params: { childId: string }; Body: { date: string; title: string; description?: string; imageUrl?: string; category: string } }>(
    "/api/children/:childId/art",
    async (req) => {
      const id = nanoid();
      const record = { id, childId: req.params.childId, ...req.body };
      db.insert(artworks).values(record).run();
      return record;
    }
  );

  // PATCH update artwork
  app.patch<{ Params: { id: string }; Body: { date?: string; title?: string; description?: string; imageUrl?: string; category?: string } }>(
    "/api/art/:id",
    async (req) => {
      db.update(artworks).set(req.body).where(eq(artworks.id, req.params.id)).run();
      return { id: req.params.id, ...req.body };
    }
  );

  // DELETE artwork
  app.delete<{ Params: { id: string } }>("/api/art/:id", async (req) => {
    db.delete(artworks).where(eq(artworks.id, req.params.id)).run();
    return { success: true };
  });
}
