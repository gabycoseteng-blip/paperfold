import express, { type Request, type Response } from "express";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, asc } from "drizzle-orm";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import Anthropic from "@anthropic-ai/sdk";

// ──── Schema (inline to avoid path alias issues in Vercel) ────
const contacts = sqliteTable("contacts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  relationshipType: text("relationship_type").notNull(),
  birthday: text("birthday"),
  anniversary: text("anniversary"),
  notes: text("notes"),
  preferences: text("preferences"),
  address: text("address"),
  createdAt: text("created_at").notNull(),
});

const occasions = sqliteTable("occasions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  contactId: integer("contact_id").notNull(),
  type: text("type").notNull(),
  date: text("date").notNull(),
  recursAnnually: integer("recurs_annually").notNull().default(1),
  status: text("status").notNull().default("upcoming"),
  cardId: integer("card_id"),
  createdAt: text("created_at").notNull(),
});

const cards = sqliteTable("cards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  artistName: text("artist_name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  occasionTypes: text("occasion_types").notNull(),
  imageFrontUrl: text("image_front_url").notNull(),
  price: integer("price").notNull(),
  stockQuantity: integer("stock_quantity").notNull().default(25),
  active: integer("active").notNull().default(1),
});

const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  status: text("status").notNull().default("pending"),
  totalCents: integer("total_cents").notNull(),
  createdAt: text("created_at").notNull(),
});

const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").notNull(),
  cardId: integer("card_id").notNull(),
  occasionId: integer("occasion_id"),
  contactId: integer("contact_id"),
  unitPriceCents: integer("unit_price_cents").notNull(),
  aiMessageSuggestion: text("ai_message_suggestion"),
});

const aiConversations = sqliteTable("ai_conversations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  contactId: integer("contact_id").notNull(),
  occasionId: integer("occasion_id"),
  messages: text("messages").notNull(),
  createdAt: text("created_at").notNull(),
});

// ──── Database Setup (in-memory for serverless — re-seeds on cold start) ────
const sqlite = new Database(":memory:");
sqlite.pragma("journal_mode = WAL");
const db = drizzle(sqlite);

// Create tables
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    relationship_type TEXT NOT NULL,
    birthday TEXT,
    anniversary TEXT,
    notes TEXT,
    preferences TEXT,
    address TEXT,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS occasions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    date TEXT NOT NULL,
    recurs_annually INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'upcoming',
    card_id INTEGER,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    artist_name TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    occasion_types TEXT NOT NULL,
    image_front_url TEXT NOT NULL,
    price INTEGER NOT NULL,
    stock_quantity INTEGER NOT NULL DEFAULT 25,
    active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    status TEXT NOT NULL DEFAULT 'pending',
    total_cents INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    card_id INTEGER NOT NULL,
    occasion_id INTEGER,
    contact_id INTEGER,
    unit_price_cents INTEGER NOT NULL,
    ai_message_suggestion TEXT
  );
  CREATE TABLE IF NOT EXISTS ai_conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_id INTEGER NOT NULL,
    occasion_id INTEGER,
    messages TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

// ──── Seed Data ────
function seedDatabase() {
  const existing = db.select().from(contacts).all();
  if (existing.length > 0) return;

  const now = new Date().toISOString();

  const contactData = [
    { name: "Mom", relationshipType: "family", birthday: "1965-04-14", notes: "Loves gardening, watercolor painting, Earl Grey tea. Very sentimental.", preferences: JSON.stringify({ interests: ["gardening", "watercolor", "tea"], style: "heartfelt" }), address: JSON.stringify({ street: "142 Maple Dr", city: "Wellesley", state: "MA", zip: "02481" }), createdAt: now },
    { name: "Dad", relationshipType: "family", birthday: "1963-05-03", notes: "Into woodworking, jazz, hiking. Practical humor.", preferences: JSON.stringify({ interests: ["woodworking", "jazz", "hiking"], style: "funny" }), address: JSON.stringify({ street: "142 Maple Dr", city: "Wellesley", state: "MA", zip: "02481" }), createdAt: now },
    { name: "Sarah Chen", relationshipType: "friend", birthday: "1994-04-22", notes: "Best friend since college. Loves travel, sushi, dogs. Recently got promoted.", preferences: JSON.stringify({ interests: ["travel", "sushi", "dogs"], style: "warm" }), address: JSON.stringify({ street: "88 Charles St", city: "Boston", state: "MA", zip: "02114" }), createdAt: now },
    { name: "Jake & Emma", relationshipType: "friend", birthday: "2020-04-28", anniversary: "2020-04-28", notes: "Met at our housewarming. Jake loves craft beer, Emma is a yoga instructor.", preferences: JSON.stringify({ interests: ["craft beer", "yoga", "cooking"], style: "celebratory" }), address: JSON.stringify({ street: "201 Beacon St", city: "Somerville", state: "MA", zip: "02143" }), createdAt: now },
    { name: "Marcus Williams", relationshipType: "colleague", birthday: "1978-05-10", notes: "VP of Engineering. Mentor figure. Big sports fan, especially basketball.", preferences: JSON.stringify({ interests: ["basketball", "tech", "leadership"], style: "professional" }), address: JSON.stringify({ street: "45 State St", city: "Cambridge", state: "MA", zip: "02139" }), createdAt: now },
    { name: "Aunt Patricia", relationshipType: "family", birthday: "1958-04-18", notes: "Lives in Vermont. Loves quilting, baking, her cats.", preferences: JSON.stringify({ interests: ["quilting", "baking", "cats"], style: "cozy" }), address: JSON.stringify({ street: "7 Elm Rd", city: "Stowe", state: "VT", zip: "05672" }), createdAt: now },
    { name: "Lily Park", relationshipType: "friend", birthday: "1996-05-15", notes: "Artist friend. Into ceramics, indie music, matcha.", preferences: JSON.stringify({ interests: ["ceramics", "indie music", "matcha"], style: "artsy" }), address: JSON.stringify({ street: "33 Tremont St Apt 4", city: "Boston", state: "MA", zip: "02108" }), createdAt: now },
    { name: "Grandma Rose", relationshipType: "family", birthday: "1934-05-08", notes: "92 years old. Loves flowers, family photos, crossword puzzles.", preferences: JSON.stringify({ interests: ["flowers", "family photos", "crosswords"], style: "classic" }), address: JSON.stringify({ street: "15 Oak Lane", city: "Newton", state: "MA", zip: "02458" }), createdAt: now },
  ];

  contactData.forEach(c => db.insert(contacts).values(c).returning().get());

  const cardData = [
    { title: "Wildflower Bouquet", artistName: "Lena Ortiz", description: "Hand-illustrated wildflowers in soft watercolor tones. A timeless birthday classic.", category: JSON.stringify(["birthday", "floral", "watercolor"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/F5E6D3/8B6F47?text=Wildflower+Bouquet", price: 850, stockQuantity: 20, active: 1 },
    { title: "Another Trip Around the Sun", artistName: "Marco DeLuca", description: "Playful retro typography with a bright sun motif. Cheerful and upbeat.", category: JSON.stringify(["birthday", "retro", "typography"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/FFF3E0/D4843A?text=Another+Trip+Around+the+Sun", price: 750, stockQuantity: 30, active: 1 },
    { title: "Botanical Birthday", artistName: "Hana Sato", description: "Delicate botanical line drawings with gold foil accents. Elegant and refined.", category: JSON.stringify(["birthday", "botanical", "elegant"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/F0F5E8/5A7A3A?text=Botanical+Birthday", price: 950, stockQuantity: 15, active: 1 },
    { title: "Cake & Confetti", artistName: "Zoe Richards", description: "A towering birthday cake surrounded by hand-drawn confetti. Pure joy on paper.", category: JSON.stringify(["birthday", "funny", "illustrated"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/FFF0F0/C45B4A?text=Cake+%26+Confetti", price: 800, stockQuantity: 25, active: 1 },
    { title: "Vintage Year", artistName: "Thomas Gray", description: "Letterpress-printed with aged typography. Perfect for wine lovers and old souls.", category: JSON.stringify(["birthday", "letterpress", "vintage"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/E8E0D8/6B5B4F?text=Vintage+Year", price: 1000, stockQuantity: 10, active: 1 },
    { title: "Mountain Morning", artistName: "Kai Nakamura", description: "Minimalist mountain landscape at sunrise. For the adventurer in your life.", category: JSON.stringify(["birthday", "minimalist", "nature"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/E8F0F5/4A7A8B?text=Mountain+Morning", price: 850, stockQuantity: 18, active: 1 },
    { title: "Golden Balloons", artistName: "Priya Sharma", description: "Shimmery gold balloons float across a cream background. Festive and fun.", category: JSON.stringify(["birthday", "festive", "gold"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/FDF8E8/B8960C?text=Golden+Balloons", price: 900, stockQuantity: 22, active: 1 },
    { title: "Abstract Joy", artistName: "River Kim", description: "Bold abstract shapes in warm palette. Modern art meets celebration.", category: JSON.stringify(["birthday", "abstract", "modern"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/F5E8E0/C17B5A?text=Abstract+Joy", price: 875, stockQuantity: 16, active: 1 },
    { title: "Grateful Heart", artistName: "Lena Ortiz", description: "A simple heart shape woven from hand-drawn leaves and flowers. Warm gratitude.", category: JSON.stringify(["thank_you", "floral", "heartfelt"]), occasionTypes: JSON.stringify(["thank_you"]), imageFrontUrl: "https://placehold.co/400x560/F5E6D3/C17B5A?text=Grateful+Heart", price: 800, stockQuantity: 20, active: 1 },
    { title: "Thanks a Bunch", artistName: "Zoe Richards", description: "A charming bouquet held by illustrated hands. Light-hearted appreciation.", category: JSON.stringify(["thank_you", "illustrated", "cute"]), occasionTypes: JSON.stringify(["thank_you"]), imageFrontUrl: "https://placehold.co/400x560/E8F5E8/5A8F6B?text=Thanks+a+Bunch", price: 750, stockQuantity: 28, active: 1 },
    { title: "Simple Thanks", artistName: "Thomas Gray", description: "Clean letterpress 'Thank You' in classic serif. Understated elegance.", category: JSON.stringify(["thank_you", "letterpress", "minimalist"]), occasionTypes: JSON.stringify(["thank_you"]), imageFrontUrl: "https://placehold.co/400x560/FAF8F5/2C2825?text=Simple+Thanks", price: 850, stockQuantity: 15, active: 1 },
    { title: "Honeybee Thanks", artistName: "Hana Sato", description: "A single honeybee on clover with 'Thank you for being sweet.' Delightful.", category: JSON.stringify(["thank_you", "nature", "whimsical"]), occasionTypes: JSON.stringify(["thank_you"]), imageFrontUrl: "https://placehold.co/400x560/FFF8E0/D4943A?text=Honeybee+Thanks", price: 800, stockQuantity: 20, active: 1 },
    { title: "Thinking of You", artistName: "River Kim", description: "Soft watercolor clouds in twilight hues. When you just want to reach out.", category: JSON.stringify(["just_because", "watercolor", "thoughtful"]), occasionTypes: JSON.stringify(["just_because"]), imageFrontUrl: "https://placehold.co/400x560/E8E0F0/7B5AA0?text=Thinking+of+You", price: 800, stockQuantity: 22, active: 1 },
    { title: "Hello, Friend", artistName: "Marco DeLuca", description: "Retro telephone illustration with 'Just called to say...' Pure nostalgia.", category: JSON.stringify(["just_because", "retro", "friendship"]), occasionTypes: JSON.stringify(["just_because"]), imageFrontUrl: "https://placehold.co/400x560/F0E8D8/8B6F47?text=Hello+Friend", price: 750, stockQuantity: 25, active: 1 },
    { title: "Sending Sunshine", artistName: "Priya Sharma", description: "Bright abstract sun rays in warm yellows and oranges. A burst of happiness.", category: JSON.stringify(["just_because", "abstract", "cheerful"]), occasionTypes: JSON.stringify(["just_because"]), imageFrontUrl: "https://placehold.co/400x560/FFF5E0/D4943A?text=Sending+Sunshine", price: 800, stockQuantity: 18, active: 1 },
    { title: "Garden Note", artistName: "Hana Sato", description: "Pressed flower design on cream stock. A gentle note for any occasion.", category: JSON.stringify(["just_because", "botanical", "elegant"]), occasionTypes: JSON.stringify(["just_because", "thank_you"]), imageFrontUrl: "https://placehold.co/400x560/F5F0E8/6B8F5A?text=Garden+Note", price: 900, stockQuantity: 14, active: 1 },
    { title: "Two Hearts", artistName: "Lena Ortiz", description: "Two intertwined botanical hearts in soft pink and green. Love grows.", category: JSON.stringify(["anniversary", "floral", "romantic"]), occasionTypes: JSON.stringify(["anniversary"]), imageFrontUrl: "https://placehold.co/400x560/F5E0E8/C17B7B?text=Two+Hearts", price: 950, stockQuantity: 12, active: 1 },
    { title: "Cheers to Us", artistName: "Marco DeLuca", description: "Two clinking champagne glasses with gold sparkle. Celebrate together.", category: JSON.stringify(["anniversary", "festive", "gold"]), occasionTypes: JSON.stringify(["anniversary"]), imageFrontUrl: "https://placehold.co/400x560/FDF8E0/B8960C?text=Cheers+to+Us", price: 900, stockQuantity: 16, active: 1 },
    { title: "Love Letter", artistName: "Thomas Gray", description: "Vintage airmail envelope design with letterpress 'To My Love.' Classic romance.", category: JSON.stringify(["anniversary", "letterpress", "vintage"]), occasionTypes: JSON.stringify(["anniversary"]), imageFrontUrl: "https://placehold.co/400x560/F5F0E8/8B6F5A?text=Love+Letter", price: 1000, stockQuantity: 10, active: 1 },
    { title: "Big Moment", artistName: "Kai Nakamura", description: "Bold geometric shapes exploding outward. For life's big milestones.", category: JSON.stringify(["congratulations", "modern", "bold"]), occasionTypes: JSON.stringify(["congratulations", "just_because"]), imageFrontUrl: "https://placehold.co/400x560/E8F0F5/4A6A8B?text=Big+Moment", price: 850, stockQuantity: 20, active: 1 },
    { title: "Stars Aligned", artistName: "Priya Sharma", description: "Constellation pattern with gold stars. Written in the stars.", category: JSON.stringify(["congratulations", "celestial", "gold"]), occasionTypes: JSON.stringify(["congratulations"]), imageFrontUrl: "https://placehold.co/400x560/1A1A2E/FFD700?text=Stars+Aligned", price: 950, stockQuantity: 14, active: 1 },
    { title: "Pop the Bubbly", artistName: "Zoe Richards", description: "Illustrated champagne bottle with popping cork and fizz. Celebration time!", category: JSON.stringify(["congratulations", "illustrated", "festive"]), occasionTypes: JSON.stringify(["congratulations", "anniversary"]), imageFrontUrl: "https://placehold.co/400x560/FFF8E8/D4943A?text=Pop+the+Bubbly", price: 800, stockQuantity: 22, active: 1 },
  ];

  cardData.forEach(c => db.insert(cards).values(c).returning().get());

  const occasionData = [
    { contactId: 1, type: "birthday", date: "2026-04-14", status: "upcoming", recursAnnually: 1, createdAt: now },
    { contactId: 2, type: "birthday", date: "2026-05-03", status: "upcoming", recursAnnually: 1, createdAt: now },
    { contactId: 3, type: "birthday", date: "2026-04-22", status: "upcoming", recursAnnually: 1, createdAt: now },
    { contactId: 4, type: "anniversary", date: "2026-04-28", status: "upcoming", recursAnnually: 1, createdAt: now },
    { contactId: 5, type: "birthday", date: "2026-05-10", status: "upcoming", recursAnnually: 1, createdAt: now },
    { contactId: 6, type: "birthday", date: "2026-04-18", status: "upcoming", recursAnnually: 1, createdAt: now },
    { contactId: 7, type: "birthday", date: "2026-05-15", status: "upcoming", recursAnnually: 1, createdAt: now },
    { contactId: 8, type: "birthday", date: "2026-05-08", status: "upcoming", recursAnnually: 1, createdAt: now },
  ];

  occasionData.forEach(o => db.insert(occasions).values(o).run());
}

seedDatabase();

// ──── In-memory cart ────
let cart: Array<{ cardId: number; occasionId?: number; contactId?: number }> = [];

// ──── Express App ────
const app = express();
app.use(express.json());

// Contacts
app.get("/api/contacts", (_req, res) => res.json(db.select().from(contacts).all()));
app.get("/api/contacts/:id", (req, res) => {
  const c = db.select().from(contacts).where(eq(contacts.id, Number(req.params.id))).get();
  c ? res.json(c) : res.status(404).json({ error: "Not found" });
});
app.post("/api/contacts", (req, res) => {
  const c = db.insert(contacts).values({ ...req.body, createdAt: new Date().toISOString() }).returning().get();
  res.status(201).json(c);
});
app.patch("/api/contacts/:id", (req, res) => {
  const c = db.update(contacts).set(req.body).where(eq(contacts.id, Number(req.params.id))).returning().get();
  c ? res.json(c) : res.status(404).json({ error: "Not found" });
});

// Occasions
app.get("/api/occasions", (_req, res) => res.json(db.select().from(occasions).orderBy(asc(occasions.date)).all()));
app.get("/api/occasions/:id", (req, res) => {
  const o = db.select().from(occasions).where(eq(occasions.id, Number(req.params.id))).get();
  o ? res.json(o) : res.status(404).json({ error: "Not found" });
});
app.get("/api/contacts/:id/occasions", (req, res) => {
  res.json(db.select().from(occasions).where(eq(occasions.contactId, Number(req.params.id))).orderBy(asc(occasions.date)).all());
});
app.post("/api/occasions", (req, res) => {
  const o = db.insert(occasions).values({ ...req.body, createdAt: new Date().toISOString() }).returning().get();
  res.status(201).json(o);
});
app.patch("/api/occasions/:id", (req, res) => {
  const o = db.update(occasions).set(req.body).where(eq(occasions.id, Number(req.params.id))).returning().get();
  o ? res.json(o) : res.status(404).json({ error: "Not found" });
});

// Cards
app.get("/api/cards", (_req, res) => res.json(db.select().from(cards).where(eq(cards.active, 1)).all()));
app.get("/api/cards/:id", (req, res) => {
  const c = db.select().from(cards).where(eq(cards.id, Number(req.params.id))).get();
  c ? res.json(c) : res.status(404).json({ error: "Not found" });
});

// Orders
app.get("/api/orders", (_req, res) => res.json(db.select().from(orders).orderBy(asc(orders.createdAt)).all()));
app.get("/api/orders/:id", (req, res) => {
  const order = db.select().from(orders).where(eq(orders.id, Number(req.params.id))).get();
  if (!order) return res.status(404).json({ error: "Not found" });
  const items = db.select().from(orderItems).where(eq(orderItems.orderId, order.id)).all();
  res.json({ ...order, items });
});
app.post("/api/orders", (req, res) => {
  const { items, totalCents } = req.body;
  const order = db.insert(orders).values({ status: "paid", totalCents, createdAt: new Date().toISOString() }).returning().get();
  for (const item of items) {
    db.insert(orderItems).values({ ...item, orderId: order.id }).returning().get();
    if (item.occasionId) {
      db.update(occasions).set({ status: "ordered" }).where(eq(occasions.id, item.occasionId)).run();
    }
  }
  const ois = db.select().from(orderItems).where(eq(orderItems.orderId, order.id)).all();
  res.status(201).json({ ...order, items: ois });
});

// Cart
app.get("/api/cart", (_req, res) => res.json(cart));
app.post("/api/cart", (req, res) => { cart.push(req.body); res.status(201).json(cart); });
app.delete("/api/cart/:index", (req, res) => {
  const idx = Number(req.params.index);
  if (idx >= 0 && idx < cart.length) cart.splice(idx, 1);
  res.json(cart);
});
app.delete("/api/cart", (_req, res) => { cart = []; res.json(cart); });

// AI Conversations
app.get("/api/conversations/:contactId", (req, res) => {
  res.json(db.select().from(aiConversations).where(eq(aiConversations.contactId, Number(req.params.contactId))).all());
});
app.post("/api/conversations", (req, res) => {
  const c = db.insert(aiConversations).values({
    contactId: req.body.contactId,
    occasionId: req.body.occasionId || null,
    messages: JSON.stringify([]),
    createdAt: new Date().toISOString(),
  }).returning().get();
  res.status(201).json(c);
});

// AI Chat (streaming)
app.post("/api/ai/chat", async (req: Request, res: Response) => {
  try {
    const { conversationId, message, contactContext } = req.body;

    let conversation = conversationId
      ? db.select().from(aiConversations).where(eq(aiConversations.id, conversationId)).get()
      : null;

    if (!conversation) {
      conversation = db.insert(aiConversations).values({
        contactId: contactContext.contactId,
        occasionId: contactContext.occasionId || null,
        messages: JSON.stringify([]),
        createdAt: new Date().toISOString(),
      }).returning().get();
    }

    const messages: Array<{ role: string; content: string; timestamp: string }> = JSON.parse(conversation.messages);
    messages.push({ role: "user", content: message, timestamp: new Date().toISOString() });

    const systemPrompt = buildSystemPrompt(contactContext);
    const anthropicMessages = messages.map(m => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const client = new Anthropic();
    let fullResponse = "";

    const stream = client.messages.stream({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: systemPrompt,
      messages: anthropicMessages,
    });

    stream.on("text", (text) => {
      fullResponse += text;
      res.write(`data: ${JSON.stringify({ type: "text", text })}\n\n`);
    });

    stream.on("end", () => {
      messages.push({ role: "assistant", content: fullResponse, timestamp: new Date().toISOString() });
      db.update(aiConversations).set({ messages: JSON.stringify(messages) }).where(eq(aiConversations.id, conversation!.id)).run();
      res.write(`data: ${JSON.stringify({ type: "done", conversationId: conversation!.id })}\n\n`);
      res.end();
    });

    stream.on("error", (error) => {
      console.error("AI stream error:", error);
      res.write(`data: ${JSON.stringify({ type: "error", error: "AI service error" })}\n\n`);
      res.end();
    });
  } catch (error) {
    console.error("AI chat error:", error);
    res.status(500).json({ error: "AI service error" });
  }
});

function buildSystemPrompt(ctx: any): string {
  let prompt = `You are a warm, helpful assistant for Paperfold Co. — a greeting card companion app. Help the user choose the perfect greeting card and write heartfelt messages.

You know about the recipient based on the context provided. Suggest card options from the catalog when asked, or help craft personalized messages. Keep suggestions genuine and personal — never generic. When suggesting messages, offer 2-3 options ranging from heartfelt to lighthearted. Remind the user to write the message in their own handwriting — that's what makes it matter.

RECIPIENT CONTEXT:
- Name: ${ctx.contactName || "Unknown"}
- Relationship: ${ctx.relationshipType || "Unknown"}
- Occasion: ${ctx.occasionType || "general"}
- Date: ${ctx.occasionDate || "upcoming"}
- Notes about them: ${ctx.notes || "No additional context"}
- Preferences/interests: ${ctx.preferences || "Not specified"}`;

  if (ctx.cardTitle) {
    prompt += `\n\nSELECTED CARD:
- Title: "${ctx.cardTitle}"
- Description: ${ctx.cardDescription || ""}
- Style: ${ctx.cardCategory || ""}`;
  }

  prompt += `\n\nGUIDELINES:
- Be conversational and warm, not formal
- When writing messages, keep them concise enough to fit inside a greeting card (2-4 sentences)
- Reference specific details about the recipient from the notes
- If suggesting cards, reference real cards from the Paperfold catalog
- Always end message suggestions with a gentle reminder: "Remember to write it in your own handwriting — that's what makes it special ✍️"`;

  return prompt;
}

export default app;
