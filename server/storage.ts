import {
  type Contact, type InsertContact, contacts,
  type Occasion, type InsertOccasion, occasions,
  type Card, type InsertCard, cards,
  type Order, type InsertOrder, orders,
  type OrderItem, type InsertOrderItem, orderItems,
  type AiConversation, type InsertAiConversation, aiConversations,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, and, gte, lte, asc } from "drizzle-orm";

const sqlite = new Database("data.db");
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite);

export interface IStorage {
  // Contacts
  getContacts(): Contact[];
  getContact(id: number): Contact | undefined;
  createContact(c: InsertContact): Contact;
  updateContact(id: number, c: Partial<InsertContact>): Contact | undefined;

  // Occasions
  getOccasions(): Occasion[];
  getOccasionsByContact(contactId: number): Occasion[];
  getOccasion(id: number): Occasion | undefined;
  createOccasion(o: InsertOccasion): Occasion;
  updateOccasion(id: number, o: Partial<InsertOccasion>): Occasion | undefined;

  // Cards
  getCards(): Card[];
  getCard(id: number): Card | undefined;

  // Orders
  getOrders(): Order[];
  getOrder(id: number): Order | undefined;
  createOrder(o: InsertOrder): Order;
  updateOrder(id: number, o: Partial<InsertOrder>): Order | undefined;

  // Order Items
  getOrderItems(orderId: number): OrderItem[];
  createOrderItem(item: InsertOrderItem): OrderItem;
  updateOrderItem(id: number, item: Partial<InsertOrderItem>): OrderItem | undefined;

  // AI Conversations
  getConversation(id: number): AiConversation | undefined;
  getConversationsByContact(contactId: number): AiConversation[];
  createConversation(c: InsertAiConversation): AiConversation;
  updateConversation(id: number, messages: string): AiConversation | undefined;
}

export class DatabaseStorage implements IStorage {
  // Contacts
  getContacts(): Contact[] {
    return db.select().from(contacts).all();
  }
  getContact(id: number): Contact | undefined {
    return db.select().from(contacts).where(eq(contacts.id, id)).get();
  }
  createContact(c: InsertContact): Contact {
    return db.insert(contacts).values({ ...c, createdAt: new Date().toISOString() }).returning().get();
  }
  updateContact(id: number, c: Partial<InsertContact>): Contact | undefined {
    return db.update(contacts).set(c).where(eq(contacts.id, id)).returning().get();
  }

  // Occasions
  getOccasions(): Occasion[] {
    return db.select().from(occasions).orderBy(asc(occasions.date)).all();
  }
  getOccasionsByContact(contactId: number): Occasion[] {
    return db.select().from(occasions).where(eq(occasions.contactId, contactId)).orderBy(asc(occasions.date)).all();
  }
  getOccasion(id: number): Occasion | undefined {
    return db.select().from(occasions).where(eq(occasions.id, id)).get();
  }
  createOccasion(o: InsertOccasion): Occasion {
    return db.insert(occasions).values({ ...o, createdAt: new Date().toISOString() }).returning().get();
  }
  updateOccasion(id: number, o: Partial<InsertOccasion>): Occasion | undefined {
    return db.update(occasions).set(o).where(eq(occasions.id, id)).returning().get();
  }

  // Cards
  getCards(): Card[] {
    return db.select().from(cards).where(eq(cards.active, 1)).all();
  }
  getCard(id: number): Card | undefined {
    return db.select().from(cards).where(eq(cards.id, id)).get();
  }

  // Orders
  getOrders(): Order[] {
    return db.select().from(orders).orderBy(asc(orders.createdAt)).all();
  }
  getOrder(id: number): Order | undefined {
    return db.select().from(orders).where(eq(orders.id, id)).get();
  }
  createOrder(o: InsertOrder): Order {
    return db.insert(orders).values({ ...o, createdAt: new Date().toISOString() }).returning().get();
  }
  updateOrder(id: number, o: Partial<InsertOrder>): Order | undefined {
    return db.update(orders).set(o).where(eq(orders.id, id)).returning().get();
  }

  // Order Items
  getOrderItems(orderId: number): OrderItem[] {
    return db.select().from(orderItems).where(eq(orderItems.orderId, orderId)).all();
  }
  createOrderItem(item: InsertOrderItem): OrderItem {
    return db.insert(orderItems).values(item).returning().get();
  }
  updateOrderItem(id: number, item: Partial<InsertOrderItem>): OrderItem | undefined {
    return db.update(orderItems).set(item).where(eq(orderItems.id, id)).returning().get();
  }

  // AI Conversations
  getConversation(id: number): AiConversation | undefined {
    return db.select().from(aiConversations).where(eq(aiConversations.id, id)).get();
  }
  getConversationsByContact(contactId: number): AiConversation[] {
    return db.select().from(aiConversations).where(eq(aiConversations.contactId, contactId)).all();
  }
  createConversation(c: InsertAiConversation): AiConversation {
    return db.insert(aiConversations).values({ ...c, createdAt: new Date().toISOString() }).returning().get();
  }
  updateConversation(id: number, messagesStr: string): AiConversation | undefined {
    return db.update(aiConversations).set({ messages: messagesStr }).where(eq(aiConversations.id, id)).returning().get();
  }
}

export const storage = new DatabaseStorage();

// ──────────────────────── SEED DATA ────────────────────────
export function seedDatabase() {
  // Check if already seeded
  const existingContacts = db.select().from(contacts).all();
  if (existingContacts.length > 0) return;

  const now = new Date().toISOString();

  // Contacts
  const contactData: (InsertContact & { createdAt: string })[] = [
    { name: "Mom", relationshipType: "family", birthday: "1965-04-14", notes: "Loves gardening, watercolor painting, Earl Grey tea. Very sentimental.", preferences: JSON.stringify({ interests: ["gardening", "watercolor", "tea"], style: "heartfelt" }), address: JSON.stringify({ street: "142 Maple Dr", city: "Wellesley", state: "MA", zip: "02481" }), createdAt: now },
    { name: "Dad", relationshipType: "family", birthday: "1963-05-03", notes: "Into woodworking, jazz, hiking. Practical humor.", preferences: JSON.stringify({ interests: ["woodworking", "jazz", "hiking"], style: "funny" }), address: JSON.stringify({ street: "142 Maple Dr", city: "Wellesley", state: "MA", zip: "02481" }), createdAt: now },
    { name: "Sarah Chen", relationshipType: "friend", birthday: "1994-04-22", notes: "Best friend since college. Loves travel, sushi, dogs. Recently got promoted.", preferences: JSON.stringify({ interests: ["travel", "sushi", "dogs"], style: "warm" }), address: JSON.stringify({ street: "88 Charles St", city: "Boston", state: "MA", zip: "02114" }), createdAt: now },
    { name: "Jake & Emma", relationshipType: "friend", birthday: "2020-04-28", anniversary: "2020-04-28", notes: "Met at our housewarming. Jake loves craft beer, Emma is a yoga instructor.", preferences: JSON.stringify({ interests: ["craft beer", "yoga", "cooking"], style: "celebratory" }), address: JSON.stringify({ street: "201 Beacon St", city: "Somerville", state: "MA", zip: "02143" }), createdAt: now },
    { name: "Marcus Williams", relationshipType: "colleague", birthday: "1978-05-10", notes: "VP of Engineering. Mentor figure. Big sports fan, especially basketball.", preferences: JSON.stringify({ interests: ["basketball", "tech", "leadership"], style: "professional" }), address: JSON.stringify({ street: "45 State St", city: "Cambridge", state: "MA", zip: "02139" }), createdAt: now },
    { name: "Aunt Patricia", relationshipType: "family", birthday: "1958-04-18", notes: "Lives in Vermont. Loves quilting, baking, her cats.", preferences: JSON.stringify({ interests: ["quilting", "baking", "cats"], style: "cozy" }), address: JSON.stringify({ street: "7 Elm Rd", city: "Stowe", state: "VT", zip: "05672" }), createdAt: now },
    { name: "Lily Park", relationshipType: "friend", birthday: "1996-05-15", notes: "Artist friend. Into ceramics, indie music, matcha.", preferences: JSON.stringify({ interests: ["ceramics", "indie music", "matcha"], style: "artsy" }), address: JSON.stringify({ street: "33 Tremont St Apt 4", city: "Boston", state: "MA", zip: "02108" }), createdAt: now },
    { name: "Grandma Rose", relationshipType: "family", birthday: "1934-05-08", notes: "92 years old. Loves flowers, family photos, crossword puzzles.", preferences: JSON.stringify({ interests: ["flowers", "family photos", "crosswords"], style: "classic" }), address: JSON.stringify({ street: "15 Oak Lane", city: "Newton", state: "MA", zip: "02458" }), createdAt: now },
  ];

  const insertedContacts = contactData.map(c => db.insert(contacts).values(c).returning().get());

  // Cards - 22 cards across categories
  const cardData: (InsertCard)[] = [
    // Birthday (8)
    { title: "Wildflower Bouquet", artistName: "Lena Ortiz", description: "Hand-illustrated wildflowers in soft watercolor tones. A timeless birthday classic.", category: JSON.stringify(["birthday", "floral", "watercolor"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/F5E6D3/8B6F47?text=Wildflower+Bouquet", price: 850, stockQuantity: 20, active: 1 },
    { title: "Another Trip Around the Sun", artistName: "Marco DeLuca", description: "Playful retro typography with a bright sun motif. Cheerful and upbeat.", category: JSON.stringify(["birthday", "retro", "typography"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/FFF3E0/D4843A?text=Another+Trip+Around+the+Sun", price: 750, stockQuantity: 30, active: 1 },
    { title: "Botanical Birthday", artistName: "Hana Sato", description: "Delicate botanical line drawings with gold foil accents. Elegant and refined.", category: JSON.stringify(["birthday", "botanical", "elegant"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/F0F5E8/5A7A3A?text=Botanical+Birthday", price: 950, stockQuantity: 15, active: 1 },
    { title: "Cake & Confetti", artistName: "Zoe Richards", description: "A towering birthday cake surrounded by hand-drawn confetti. Pure joy on paper.", category: JSON.stringify(["birthday", "funny", "illustrated"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/FFF0F0/C45B4A?text=Cake+%26+Confetti", price: 800, stockQuantity: 25, active: 1 },
    { title: "Vintage Year", artistName: "Thomas Gray", description: "Letterpress-printed with aged typography. Perfect for wine lovers and old souls.", category: JSON.stringify(["birthday", "letterpress", "vintage"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/E8E0D8/6B5B4F?text=Vintage+Year", price: 1000, stockQuantity: 10, active: 1 },
    { title: "Mountain Morning", artistName: "Kai Nakamura", description: "Minimalist mountain landscape at sunrise. For the adventurer in your life.", category: JSON.stringify(["birthday", "minimalist", "nature"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/E8F0F5/4A7A8B?text=Mountain+Morning", price: 850, stockQuantity: 18, active: 1 },
    { title: "Golden Balloons", artistName: "Priya Sharma", description: "Shimmery gold balloons float across a cream background. Festive and fun.", category: JSON.stringify(["birthday", "festive", "gold"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/FDF8E8/B8960C?text=Golden+Balloons", price: 900, stockQuantity: 22, active: 1 },
    { title: "Abstract Joy", artistName: "River Kim", description: "Bold abstract shapes in warm palette. Modern art meets celebration.", category: JSON.stringify(["birthday", "abstract", "modern"]), occasionTypes: JSON.stringify(["birthday"]), imageFrontUrl: "https://placehold.co/400x560/F5E8E0/C17B5A?text=Abstract+Joy", price: 875, stockQuantity: 16, active: 1 },

    // Thank You (4)
    { title: "Grateful Heart", artistName: "Lena Ortiz", description: "A simple heart shape woven from hand-drawn leaves and flowers. Warm gratitude.", category: JSON.stringify(["thank_you", "floral", "heartfelt"]), occasionTypes: JSON.stringify(["thank_you"]), imageFrontUrl: "https://placehold.co/400x560/F5E6D3/C17B5A?text=Grateful+Heart", price: 800, stockQuantity: 20, active: 1 },
    { title: "Thanks a Bunch", artistName: "Zoe Richards", description: "A charming bouquet held by illustrated hands. Light-hearted appreciation.", category: JSON.stringify(["thank_you", "illustrated", "cute"]), occasionTypes: JSON.stringify(["thank_you"]), imageFrontUrl: "https://placehold.co/400x560/E8F5E8/5A8F6B?text=Thanks+a+Bunch", price: 750, stockQuantity: 28, active: 1 },
    { title: "Simple Thanks", artistName: "Thomas Gray", description: "Clean letterpress 'Thank You' in classic serif. Understated elegance.", category: JSON.stringify(["thank_you", "letterpress", "minimalist"]), occasionTypes: JSON.stringify(["thank_you"]), imageFrontUrl: "https://placehold.co/400x560/FAF8F5/2C2825?text=Simple+Thanks", price: 850, stockQuantity: 15, active: 1 },
    { title: "Honeybee Thanks", artistName: "Hana Sato", description: "A single honeybee on clover with 'Thank you for being sweet.' Delightful.", category: JSON.stringify(["thank_you", "nature", "whimsical"]), occasionTypes: JSON.stringify(["thank_you"]), imageFrontUrl: "https://placehold.co/400x560/FFF8E0/D4943A?text=Honeybee+Thanks", price: 800, stockQuantity: 20, active: 1 },

    // Just Because (4)
    { title: "Thinking of You", artistName: "River Kim", description: "Soft watercolor clouds in twilight hues. When you just want to reach out.", category: JSON.stringify(["just_because", "watercolor", "thoughtful"]), occasionTypes: JSON.stringify(["just_because"]), imageFrontUrl: "https://placehold.co/400x560/E8E0F0/7B5AA0?text=Thinking+of+You", price: 800, stockQuantity: 22, active: 1 },
    { title: "Hello, Friend", artistName: "Marco DeLuca", description: "Retro telephone illustration with 'Just called to say...' Pure nostalgia.", category: JSON.stringify(["just_because", "retro", "friendship"]), occasionTypes: JSON.stringify(["just_because"]), imageFrontUrl: "https://placehold.co/400x560/F0E8D8/8B6F47?text=Hello+Friend", price: 750, stockQuantity: 25, active: 1 },
    { title: "Sending Sunshine", artistName: "Priya Sharma", description: "Bright abstract sun rays in warm yellows and oranges. A burst of happiness.", category: JSON.stringify(["just_because", "abstract", "cheerful"]), occasionTypes: JSON.stringify(["just_because"]), imageFrontUrl: "https://placehold.co/400x560/FFF5E0/D4943A?text=Sending+Sunshine", price: 800, stockQuantity: 18, active: 1 },
    { title: "Garden Note", artistName: "Hana Sato", description: "Pressed flower design on cream stock. A gentle note for any occasion.", category: JSON.stringify(["just_because", "botanical", "elegant"]), occasionTypes: JSON.stringify(["just_because", "thank_you"]), imageFrontUrl: "https://placehold.co/400x560/F5F0E8/6B8F5A?text=Garden+Note", price: 900, stockQuantity: 14, active: 1 },

    // Anniversary (3)
    { title: "Two Hearts", artistName: "Lena Ortiz", description: "Two intertwined botanical hearts in soft pink and green. Love grows.", category: JSON.stringify(["anniversary", "floral", "romantic"]), occasionTypes: JSON.stringify(["anniversary"]), imageFrontUrl: "https://placehold.co/400x560/F5E0E8/C17B7B?text=Two+Hearts", price: 950, stockQuantity: 12, active: 1 },
    { title: "Cheers to Us", artistName: "Marco DeLuca", description: "Two clinking champagne glasses with gold sparkle. Celebrate together.", category: JSON.stringify(["anniversary", "festive", "gold"]), occasionTypes: JSON.stringify(["anniversary"]), imageFrontUrl: "https://placehold.co/400x560/FDF8E0/B8960C?text=Cheers+to+Us", price: 900, stockQuantity: 16, active: 1 },
    { title: "Love Letter", artistName: "Thomas Gray", description: "Vintage airmail envelope design with letterpress 'To My Love.' Classic romance.", category: JSON.stringify(["anniversary", "letterpress", "vintage"]), occasionTypes: JSON.stringify(["anniversary"]), imageFrontUrl: "https://placehold.co/400x560/F5F0E8/8B6F5A?text=Love+Letter", price: 1000, stockQuantity: 10, active: 1 },

    // Congratulations (3)
    { title: "Big Moment", artistName: "Kai Nakamura", description: "Bold geometric shapes exploding outward. For life's big milestones.", category: JSON.stringify(["congratulations", "modern", "bold"]), occasionTypes: JSON.stringify(["congratulations", "just_because"]), imageFrontUrl: "https://placehold.co/400x560/E8F0F5/4A6A8B?text=Big+Moment", price: 850, stockQuantity: 20, active: 1 },
    { title: "Stars Aligned", artistName: "Priya Sharma", description: "Constellation pattern with gold stars. Written in the stars.", category: JSON.stringify(["congratulations", "celestial", "gold"]), occasionTypes: JSON.stringify(["congratulations"]), imageFrontUrl: "https://placehold.co/400x560/1A1A2E/FFD700?text=Stars+Aligned", price: 950, stockQuantity: 14, active: 1 },
    { title: "Pop the Bubbly", artistName: "Zoe Richards", description: "Illustrated champagne bottle with popping cork and fizz. Celebration time!", category: JSON.stringify(["congratulations", "illustrated", "festive"]), occasionTypes: JSON.stringify(["congratulations", "anniversary"]), imageFrontUrl: "https://placehold.co/400x560/FFF8E8/D4943A?text=Pop+the+Bubbly", price: 800, stockQuantity: 22, active: 1 },
  ];

  cardData.forEach(c => db.insert(cards).values(c).returning().get());

  // Occasions — auto-generate for each contact's birthday (use 2026 dates)
  const occasionData: { contactId: number; type: string; date: string; status: string }[] = [
    { contactId: 1, type: "birthday", date: "2026-04-14", status: "upcoming" },
    { contactId: 2, type: "birthday", date: "2026-05-03", status: "upcoming" },
    { contactId: 3, type: "birthday", date: "2026-04-22", status: "upcoming" },
    { contactId: 4, type: "anniversary", date: "2026-04-28", status: "upcoming" },
    { contactId: 5, type: "birthday", date: "2026-05-10", status: "upcoming" },
    { contactId: 6, type: "birthday", date: "2026-04-18", status: "upcoming" },
    { contactId: 7, type: "birthday", date: "2026-05-15", status: "upcoming" },
    { contactId: 8, type: "birthday", date: "2026-05-08", status: "upcoming" },
  ];

  occasionData.forEach(o => {
    db.insert(occasions).values({
      ...o,
      recursAnnually: 1,
      createdAt: now,
    }).run();
  });
}
