import { sqliteTable, text, real } from "drizzle-orm/sqlite-core";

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
  subject: text("subject"),
  teacherNotes: text("teacher_notes"),
  achievements: text("achievements"), // JSON array stored as string
});

export const artworks = sqliteTable("artworks", {
  id: text("id").primaryKey(),
  childId: text("child_id").notNull().references(() => children.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  category: text("category").notNull(), // drawing | painting | craft | digital | other
});

export const milestones = sqliteTable("milestones", {
  id: text("id").primaryKey(),
  childId: text("child_id").notNull().references(() => children.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(), // first | achievement | memory | skill
  icon: text("icon"),
});
