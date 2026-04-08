import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useSearch, Link } from "wouter";
import { ArrowLeft, Send, User, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import type { Contact, Occasion, Card } from "@shared/schema";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AiAssistant() {
  const params = useParams<{ contactId: string }>();
  const searchStr = useSearch();
  const searchParams = new URLSearchParams(searchStr);
  const occasionIdParam = searchParams.get("occasion");

  const { data: contact, isLoading: cLoading } = useQuery<Contact>({
    queryKey: ["/api/contacts", params.contactId],
  });
  const { data: occasions = [] } = useQuery<Occasion[]>({ queryKey: ["/api/occasions"] });
  const { data: cards = [] } = useQuery<Card[]>({ queryKey: ["/api/cards"] });

  const occasion = occasionIdParam
    ? occasions.find(o => o.id === Number(occasionIdParam))
    : occasions.find(o => o.contactId === Number(params.contactId) && o.status !== "mailed" && o.status !== "skipped");

  const selectedCard = occasion?.cardId ? cards.find(c => c.id === occasion.cardId) : null;

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isStreaming || !contact) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsStreaming(true);

    // Build contact context for the system prompt
    const prefs = contact.preferences ? JSON.parse(contact.preferences) : {};
    const contactContext = {
      contactId: contact.id,
      contactName: contact.name,
      relationshipType: contact.relationshipType,
      occasionType: occasion?.type || "general",
      occasionDate: occasion?.date || "",
      notes: contact.notes || "",
      preferences: prefs.interests?.join(", ") || "",
      occasionId: occasion?.id || null,
      cardTitle: selectedCard?.title || "",
      cardDescription: selectedCard?.description || "",
      cardCategory: selectedCard?.category || "",
    };

    try {
      const API_BASE = "__PORT_5000__".startsWith("__") ? "" : "__PORT_5000__";
      const response = await fetch(`${API_BASE}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          message: userMessage,
          contactContext,
        }),
      });

      if (!response.ok) throw new Error("Failed to get AI response");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = "";

      setMessages(prev => [...prev, { role: "assistant", content: "" }]);

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === "text") {
              assistantMessage += data.text;
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "assistant", content: assistantMessage };
                return updated;
              });
            } else if (data.type === "done") {
              setConversationId(data.conversationId);
            }
          } catch {}
        }
      }
    } catch (error) {
      console.error("AI chat error:", error);
      setMessages(prev => [...prev.slice(0, -1), {
        role: "assistant",
        content: "I'm sorry, I had trouble responding. Please try again.",
      }]);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (cLoading || !contact) {
    return (
      <div className="max-w-lg mx-auto px-4 py-6 md:ml-60">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] md:ml-56 max-w-2xl mx-auto" data-testid="ai-assistant">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <Link href={occasion ? `/occasions/${occasion.id}` : `/contacts/${contact.id}`}>
            <Button variant="ghost" size="sm" className="p-1">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-semibold truncate flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              Card Assistant
            </h1>
            <p className="text-xs text-muted-foreground truncate">
              Helping with {contact.name}'s {occasion?.type?.replace('_', ' ') || "card"}
            </p>
          </div>
        </div>

        {/* Context Banner */}
        <div className="mt-2 p-2 bg-primary/5 rounded-lg text-xs">
          <span className="font-medium">{contact.name}</span>
          <span className="text-muted-foreground"> · {contact.relationshipType} · </span>
          {contact.notes && <span className="text-muted-foreground">{contact.notes.substring(0, 80)}...</span>}
          {selectedCard && (
            <div className="mt-1">
              <span className="text-primary font-medium">Card: </span>
              <span className="text-muted-foreground">{selectedCard.title}</span>
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4" data-testid="chat-messages">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <div className="inline-flex p-3 rounded-full bg-primary/10 mb-3">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <p className="text-sm font-medium mb-1">Hi! I'm your card assistant.</p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              I can help you pick the perfect card for {contact.name} and write a heartfelt message. What would you like help with?
            </p>
            <div className="flex flex-wrap gap-2 justify-center mt-4">
              {[
                "Help me pick a card",
                "Write a birthday message",
                "Something heartfelt but not cheesy",
              ].map(suggestion => (
                <button
                  key={suggestion}
                  onClick={() => { setInput(suggestion); setTimeout(() => textareaRef.current?.focus(), 0); }}
                  className="px-3 py-1.5 rounded-full bg-muted text-xs font-medium text-muted-foreground hover:bg-accent transition-colors"
                  data-testid={`suggestion-${suggestion.slice(0, 10)}`}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-br-md"
                  : "bg-muted rounded-bl-md"
              }`}
              data-testid={`message-${msg.role}-${i}`}
            >
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
            )}
          </div>
        ))}

        {isStreaming && messages[messages.length - 1]?.role !== "assistant" && (
          <div className="flex gap-2">
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-border bg-card">
        <div className="flex gap-2 items-end">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Ask about cards for ${contact.name}...`}
            className="min-h-[40px] max-h-[120px] resize-none text-sm"
            rows={1}
            data-testid="chat-input"
          />
          <Button
            size="sm"
            onClick={sendMessage}
            disabled={!input.trim() || isStreaming}
            className="h-10 w-10 p-0 flex-shrink-0"
            data-testid="send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1.5 text-center">
          Remember to write your message in your own handwriting — that's what makes it special ✍️
        </p>
      </div>
    </div>
  );
}
