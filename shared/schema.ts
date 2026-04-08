import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const contacts = sqliteTable("contacts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  relationshipType: text("relationship_type").notNull(), // family, friend, partner, colleague, client, other
  birthday: text("birthday"), // ISO date string
  anniversary: text("anniversary"), // ISO date string, nullable
  notes: text("notes"), // relationship context for AI
  preferences: text("preferences"), // JSON string — interests/style prefs
  address: text("address"), // JSON string — {street, city, state, zip}
  createdAt: text("created_at").notNull(),
});

export const occasions = sqliteTable("occasions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  contactId: integer("contact_id").notNull(),
  type: text("type").notNull(), // birthday, anniversary, holiday, thank_you, just_because, custom
  date: text("date").notNull(), // ISO date
  recursAnnually: integer("recurs_annually").notNull().default(1), // boolean
  status: text("status").notNull().default("upcoming"), // upcoming, card_selected, ordered, written, mailed, skipped
  cardId: integer("card_id"),
  createdAt: text("created_at").notNull(),
});

export const cards = sqliteTable("cards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  artistName: text("artist_name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // JSON array string e.g. '["birthday","funny"]'
  occasionTypes: text("occasion_types").notNull(), // JSON array string
  imageFrontUrl: text("image_front_url").notNull(),
  price: integer("price").notNull(), // cents 750-1000
  stockQuantity: integer("stock_quantity").notNull().default(25),
  active: integer("active").notNull().default(1),
});

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  status: text("status").notNull().default("pending"), // pending, paid, shipped, delivered
  totalCents: integer("total_cents").notNull(),
  createdAt: text("created_at").notNull(),
});

export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").notNull(),
  cardId: integer("card_id").notNull(),
  occasionId: integer("occasion_id"),
  contactId: integer("contact_id"),
  unitPriceCents: integer("unit_price_cents").notNull(),
  aiMessageSuggestion: text("ai_message_suggestion"),
});

export const aiConversations = sqliteTable("ai_conversations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  contactId: integer("contact_id").notNull(),
  occasionId: integer("occasion_id"),
  messages: text("messages").notNull(), // JSON array of {role, content, timestamp}
  createdAt: text("created_at").notNull(),
});

// Insert schemas
export const insertContactSchema = createInsertSchema(contacts).omit({ id: true, createdAt: true });
export const insertOccasionSchema = createInsertSchema(occasions).omit({ id: true, createdAt: true });
export const insertCardSchema = createInsertSchema(cards).omit({ id: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true });
export const insertOrderItemSchema = createInsertSchema(orderItems).omit({ id: true });
export const insertAiConversationSchema = createInsertSchema(aiConversations).omit({ id: true, createdAt: true });

// Types
export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
export type Occasion = typeof occasions.$inferSelect;
export type InsertOccasion = z.infer<typeof insertOccasionSchema>;
export type Card = typeof cards.$inferSelect;
export type InsertCard = z.infer<typeof insertCardSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type AiConversation = typeof aiConversations.$inferSelect;
export type InsertAiConversation = z.infer<typeof insertAiConversationSchema>;
