import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  cosmicTier: text("cosmic_tier").notNull().default("Mundane Mortal"),
  tierLevel: integer("tier_level").notNull().default(1),
  absurdityScore: integer("absurdity_score").notNull().default(0),
});

export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  rarity: text("rarity").notNull().default("common"),
  triggerType: text("trigger_type").notNull(),
  triggerValue: integer("trigger_value"),
});

export const userAchievements = pgTable("user_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  achievementId: varchar("achievement_id").notNull().references(() => achievements.id),
  earnedAt: timestamp("earned_at").notNull().defaultNow(),
  usedInForge: boolean("used_in_forge").notNull().default(false),
});

export const concatenatios = pgTable("concatenatios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  sourceAchievements: text("source_achievements").array().notNull(),
  cosmicPotential: integer("cosmic_potential").notNull(),
  lore: text("lore"),
  forgedAt: timestamp("forged_at").notNull().defaultNow(),
});

export const reactions = pgTable("reactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  concatenatioId: varchar("concatenatio_id").notNull().references(() => concatenatios.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  reactionType: text("reaction_type").notNull(),
});

export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  concatenatioId: varchar("concatenatio_id").notNull().references(() => concatenatios.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  cosmicResonance: integer("cosmic_resonance").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  earnedAt: true,
});

export const insertConcatenatioSchema = createInsertSchema(concatenatios).omit({
  id: true,
  forgedAt: true,
});

export const insertReactionSchema = createInsertSchema(reactions).omit({
  id: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
  cosmicResonance: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type Concatenatio = typeof concatenatios.$inferSelect;
export type InsertConcatenatio = z.infer<typeof insertConcatenatioSchema>;
export type Reaction = typeof reactions.$inferSelect;
export type InsertReaction = z.infer<typeof insertReactionSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;