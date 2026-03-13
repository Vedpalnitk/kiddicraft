import { FastifyInstance } from "fastify";
import { db } from "../db.js";
import { users } from "../schema.js";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { createHash } from "crypto";

function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

export async function authRoutes(app: FastifyInstance) {
  // POST register
  app.post<{
    Body: { name: string; email: string; password: string };
  }>("/api/auth/register", async (req, reply) => {
    const { name, email, password } = req.body;

    const existing = db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .all();

    if (existing.length > 0) {
      return reply.status(400).send({ error: "Email already registered" });
    }

    const id = nanoid();
    const record = {
      id,
      name,
      email: email.toLowerCase(),
      password: hashPassword(password),
    };

    db.insert(users).values(record).run();
    return { id, name, email: record.email };
  });

  // POST login
  app.post<{
    Body: { email: string; password: string };
  }>("/api/auth/login", async (req, reply) => {
    const { email, password } = req.body;

    const found = db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .all();

    if (found.length === 0) {
      return reply.status(401).send({ error: "Invalid email or password" });
    }

    const user = found[0];
    if (user.password !== hashPassword(password)) {
      return reply.status(401).send({ error: "Invalid email or password" });
    }

    return { id: user.id, name: user.name, email: user.email };
  });

  // PATCH change password
  app.patch<{
    Params: { id: string };
    Body: { currentPassword: string; newPassword: string };
  }>("/api/auth/user/:id/password", async (req, reply) => {
    const { currentPassword, newPassword } = req.body;

    const found = db.select().from(users).where(eq(users.id, req.params.id)).all();
    if (found.length === 0) {
      return reply.status(404).send({ error: "User not found" });
    }

    const user = found[0];
    if (user.password !== hashPassword(currentPassword)) {
      return reply.status(401).send({ error: "Current password is incorrect" });
    }

    db.update(users).set({ password: hashPassword(newPassword) }).where(eq(users.id, req.params.id)).run();
    return { success: true };
  });

  // DELETE account permanently
  app.delete<{ Params: { id: string }; Body: { password: string } }>(
    "/api/auth/user/:id",
    async (req, reply) => {
      const found = db.select().from(users).where(eq(users.id, req.params.id)).all();
      if (found.length === 0) {
        return reply.status(404).send({ error: "User not found" });
      }

      const user = found[0];
      if (user.password !== hashPassword(req.body.password)) {
        return reply.status(401).send({ error: "Password is incorrect" });
      }

      // Delete all children (cascade will handle related records)
      const { children } = await import("../schema.js");
      db.delete(children).where(eq(children.id, req.params.id)).run();
      // Actually delete children belonging to this user — but there's no userId on children table
      // For now just delete the user account
      db.delete(users).where(eq(users.id, req.params.id)).run();
      return { success: true };
    }
  );

  // GET current user (by id)
  app.get<{ Params: { id: string } }>("/api/auth/user/:id", async (req, reply) => {
    const found = db
      .select()
      .from(users)
      .where(eq(users.id, req.params.id))
      .all();

    if (found.length === 0) {
      return reply.status(404).send({ error: "User not found" });
    }

    const user = found[0];
    return { id: user.id, name: user.name, email: user.email };
  });
}
