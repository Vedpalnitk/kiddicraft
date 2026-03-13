import { sqliteTable, text, real, integer } from "drizzle-orm/sqlite-core";

export const children = sqliteTable("children", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nickname: text("nickname"),
  birthDate: text("birth_date").notNull(),
  avatar: text("avatar"),
  favoriteColor: text("favorite_color"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const growthRecords = sqliteTable("growth_records", {
  id: text("id").primaryKey(),
  childId: text("child_id").notNull().references(() => children.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  height: real("height").notNull(),
  weight: real("weight").notNull(),
  notes: text("notes"),
});

export const schoolReports = sqliteTable("school_reports", {
  id: text("id").primaryKey(),
  childId: text("child_id").notNull().references(() => children.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  title: text("title").notNull(),
  grade: text("grade"),
  percentile: real("percentile"),
  subject: text("subject"),
  teacherNotes: text("teacher_notes"),
  achievements: text("achievements"), // JSON array stored as string
  documentUrl: text("document_url"),
  documentName: text("document_name"),
  folder: text("folder"),
});

export const artworks = sqliteTable("artworks", {
  id: text("id").primaryKey(),
  childId: text("child_id").notNull().references(() => children.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  category: text("category").notNull(), // drawing | painting | craft | digital | other
  folder: text("folder"),
});

export const milestones = sqliteTable("milestones", {
  id: text("id").primaryKey(),
  childId: text("child_id").notNull().references(() => children.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(), // first | achievement | memory | skill
  icon: text("icon"),
  folder: text("folder"),
});

export const journalEntries = sqliteTable("journal_entries", {
  id: text("id").primaryKey(),
  childId: text("child_id").notNull().references(() => children.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  title: text("title").notNull(),
  content: text("content"),
  mood: text("mood"), // happy | sad | excited | tired | silly
  folder: text("folder"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const reminders = sqliteTable("reminders", {
  id: text("id").primaryKey(),
  childId: text("child_id").notNull().references(() => children.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: text("due_date").notNull(),
  category: text("category"), // vaccination | school_event | birthday | doctor | other
  completed: integer("completed").notNull().default(0), // 0 or 1
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  password: text("password").notNull(), // hashed
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});
