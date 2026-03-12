import { FastifyInstance } from "fastify";
import { db } from "../db.js";
import { schoolReports } from "../schema.js";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "fs";
import { join } from "path";

export async function schoolRoutes(app: FastifyInstance) {
  // Ensure uploads directory exists
  mkdirSync("data/uploads", { recursive: true });

  // GET school reports for a child
  app.get<{ Params: { childId: string } }>("/api/children/:childId/school", async (req) => {
    const reports = db.select().from(schoolReports).where(eq(schoolReports.childId, req.params.childId)).orderBy(desc(schoolReports.date)).all();
    return reports.map((r) => ({ ...r, achievements: r.achievements ? JSON.parse(r.achievements) : [] }));
  });

  // POST create school report
  app.post<{
    Params: { childId: string };
    Body: {
      date: string;
      title: string;
      grade?: string;
      percentile?: number;
      subject?: string;
      teacherNotes?: string;
      achievements?: string[];
      documentUrl?: string;
      documentName?: string;
    };
  }>(
    "/api/children/:childId/school",
    async (req) => {
      const id = nanoid();
      const { achievements, ...rest } = req.body;
      const record = {
        id,
        childId: req.params.childId,
        ...rest,
        achievements: achievements ? JSON.stringify(achievements) : null,
      };
      db.insert(schoolReports).values(record).run();
      return { id, childId: req.params.childId, ...req.body };
    }
  );

  // PATCH update school report
  app.patch<{
    Params: { id: string };
    Body: {
      date?: string;
      title?: string;
      grade?: string;
      percentile?: number;
      subject?: string;
      teacherNotes?: string;
      achievements?: string[];
      documentUrl?: string;
      documentName?: string;
    };
  }>(
    "/api/school/:id",
    async (req) => {
      const { achievements, ...rest } = req.body;
      const updates: any = { ...rest };
      if (achievements !== undefined) updates.achievements = JSON.stringify(achievements);
      db.update(schoolReports).set(updates).where(eq(schoolReports.id, req.params.id)).run();
      return { id: req.params.id, ...req.body };
    }
  );

  // POST upload document
  app.post("/api/upload", async (req, reply) => {
    const data = await req.file();
    if (!data) {
      return reply.status(400).send({ error: "No file uploaded" });
    }

    const ext = data.filename.split(".").pop() || "bin";
    const id = nanoid();
    const filename = `${id}.${ext}`;
    const filepath = join("data", "uploads", filename);

    const buffer = await data.toBuffer();
    writeFileSync(filepath, buffer);

    return {
      url: `/api/uploads/${filename}`,
      name: data.filename,
    };
  });

  // Serve uploaded files
  app.get<{ Params: { filename: string } }>("/api/uploads/:filename", async (req, reply) => {
    const filepath = join("data", "uploads", req.params.filename);
    if (!existsSync(filepath)) {
      return reply.status(404).send({ error: "File not found" });
    }

    const ext = req.params.filename.split(".").pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      pdf: "application/pdf",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };

    reply.header("Content-Type", mimeTypes[ext || ""] || "application/octet-stream");
    return readFileSync(filepath);
  });

  // DELETE school report
  app.delete<{ Params: { id: string } }>("/api/school/:id", async (req) => {
    db.delete(schoolReports).where(eq(schoolReports.id, req.params.id)).run();
    return { success: true };
  });
}
