import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage, seedDatabase } from "./storage";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed database on startup
  seedDatabase();

  // ──── CONTACTS ────
  app.get("/api/contacts", (_req: Request, res: Response) => {
    const result = storage.getContacts();
    res.json(result);
  });

  app.get("/api/contacts/:id", (req: Request, res: Response) => {
    const contact = storage.getContact(Number(req.params.id));
    if (!contact) return res.status(404).json({ error: "Contact not found" });
    res.json(contact);
  });

  app.post("/api/contacts", (req: Request, res: Response) => {
    const contact = storage.createContact(req.body);
    res.status(201).json(contact);
  });

  app.patch("/api/contacts/:id", (req: Request, res: Response) => {
    const contact = storage.updateContact(Number(req.params.id), req.body);
    if (!contact) return res.status(404).json({ error: "Contact not found" });
    res.json(contact);
  });

  // ──── OCCASIONS ────
  app.get("/api/occasions", (_req: Request, res: Response) => {
    const result = storage.getOccasions();
    res.json(result);
  });

  app.get("/api/occasions/:id", (req: Request, res: Response) => {
    const occasion = storage.getOccasion(Number(req.params.id));
    if (!occasion) return res.status(404).json({ error: "Occasion not found" });
    res.json(occasion);
  });

  app.get("/api/contacts/:id/occasions", (req: Request, res: Response) => {
    const result = storage.getOccasionsByContact(Number(req.params.id));
    res.json(result);
  });

  app.post("/api/occasions", (req: Request, res: Response) => {
    const occasion = storage.createOccasion(req.body);
    res.status(201).json(occasion);
  });

  app.patch("/api/occasions/:id", (req: Request, res: Response) => {
    const occasion = storage.updateOccasion(Number(req.params.id), req.body);
    if (!occasion) return res.status(404).json({ error: "Occasion not found" });
    res.json(occasion);
  });

  // ──── CARDS ────
  app.get("/api/cards", (_req: Request, res: Response) => {
    const result = storage.getCards();
    res.json(result);
  });

  app.get("/api/cards/:id", (req: Request, res: Response) => {
    const card = storage.getCard(Number(req.params.id));
    if (!card) return res.status(404).json({ error: "Card not found" });
    res.json(card);
  });

  // ──── ORDERS ────
  app.get("/api/orders", (_req: Request, res: Response) => {
    const result = storage.getOrders();
    res.json(result);
  });

  app.get("/api/orders/:id", (req: Request, res: Response) => {
    const order = storage.getOrder(Number(req.params.id));
    if (!order) return res.status(404).json({ error: "Order not found" });
    const items = storage.getOrderItems(order.id);
    res.json({ ...order, items });
  });

  app.post("/api/orders", (req: Request, res: Response) => {
    const { items, totalCents } = req.body;
    const order = storage.createOrder({ status: "paid", totalCents });
    for (const item of items) {
      storage.createOrderItem({ ...item, orderId: order.id });
      // Update occasion status if linked
      if (item.occasionId) {
        storage.updateOccasion(item.occasionId, { status: "ordered" });
      }
    }
    const orderItems = storage.getOrderItems(order.id);
    res.status(201).json({ ...order, items: orderItems });
  });

  // ──── CART (in-memory, server-side for simplicity since no localStorage) ────
  let cart: Array<{ cardId: number; occasionId?: number; contactId?: number }> = [];

  app.get("/api/cart", (_req: Request, res: Response) => {
    res.json(cart);
  });

  app.post("/api/cart", (req: Request, res: Response) => {
    cart.push(req.body);
    res.status(201).json(cart);
  });

  app.delete("/api/cart/:index", (req: Request, res: Response) => {
    const idx = Number(req.params.index);
    if (idx >= 0 && idx < cart.length) {
      cart.splice(idx, 1);
    }
    res.json(cart);
  });

  app.delete("/api/cart", (_req: Request, res: Response) => {
    cart = [];
    res.json(cart);
  });

  // ──── AI CONVERSATIONS ────
  app.get("/api/conversations/:contactId", (req: Request, res: Response) => {
    const result = storage.getConversationsByContact(Number(req.params.contactId));
    res.json(result);
  });

  app.post("/api/conversations", (req: Request, res: Response) => {
    const conversation = storage.createConversation({
      contactId: req.body.contactId,
      occasionId: req.body.occasionId || null,
      messages: JSON.stringify([]),
    });
    res.status(201).json(conversation);
  });

  // ──── AI CHAT (streaming) ────
  app.post("/api/ai/chat", async (req: Request, res: Response) => {
    try {
      const { conversationId, message, contactContext } = req.body;

      // Get or create conversation
      let conversation = conversationId ? storage.getConversation(conversationId) : null;
      if (!conversation) {
        conversation = storage.createConversation({
          contactId: contactContext.contactId,
          occasionId: contactContext.occasionId || null,
          messages: JSON.stringify([]),
        });
      }

      // Parse existing messages
      const messages: Array<{ role: string; content: string; timestamp: string }> = JSON.parse(conversation.messages);

      // Add user message
      messages.push({ role: "user", content: message, timestamp: new Date().toISOString() });

      // Build system prompt
      const systemPrompt = buildSystemPrompt(contactContext);

      // Build Anthropic messages (only role: user/assistant)
      const anthropicMessages = messages.map(m => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      // Set up SSE
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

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
        // Save assistant message
        messages.push({ role: "assistant", content: fullResponse, timestamp: new Date().toISOString() });
        storage.updateConversation(conversation!.id, JSON.stringify(messages));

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

  return httpServer;
}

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
