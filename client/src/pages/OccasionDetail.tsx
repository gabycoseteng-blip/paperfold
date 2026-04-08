import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { ArrowLeft, Cake, Heart, Gift, Sparkles, PenTool, Mail, Check, ShoppingBag, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Occasion, Contact, Card } from "@shared/schema";

const occasionIcons: Record<string, typeof Cake> = {
  birthday: Cake,
  anniversary: Heart,
  thank_you: Gift,
  just_because: Sparkles,
};

const statusSteps = ["upcoming", "card_selected", "ordered", "written", "mailed"];
const statusLabels: Record<string, string> = {
  upcoming: "No Card Yet",
  card_selected: "Card Selected",
  ordered: "Ordered",
  written: "Message Written",
  mailed: "Mailed ✓",
};

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function OccasionDetail() {
  const params = useParams<{ id: string }>();
  const { data: occasion, isLoading } = useQuery<Occasion>({ queryKey: ["/api/occasions", params.id] });
  const { data: contacts = [] } = useQuery<Contact[]>({ queryKey: ["/api/contacts"] });
  const { data: cards = [] } = useQuery<Card[]>({ queryKey: ["/api/cards"] });
  const { toast } = useToast();

  const contact = contacts.find(c => c.id === occasion?.contactId);
  const selectedCard = occasion?.cardId ? cards.find(c => c.id === occasion.cardId) : null;
  const Icon = occasion ? (occasionIcons[occasion.type] || Gift) : Gift;

  const updateStatus = useMutation({
    mutationFn: async (status: string) => {
      const res = await apiRequest("PATCH", `/api/occasions/${params.id}`, { status });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/occasions", params.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/occasions"] });
      toast({ title: "Status updated!", description: `Marked as ${statusLabels[data.status]}` });
    },
  });

  if (isLoading || !occasion) {
    return (
      <div className="max-w-lg mx-auto px-4 py-6 md:ml-60">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  const days = daysUntil(occasion.date);
  const currentStepIdx = statusSteps.indexOf(occasion.status);

  return (
    <div className="max-w-lg mx-auto px-4 py-6 md:ml-60" data-testid="occasion-detail">
      <Link href="/">
        <Button variant="ghost" size="sm" className="gap-1 mb-4 -ml-2 text-muted-foreground">
          <ArrowLeft className="w-4 h-4" />
          Dashboard
        </Button>
      </Link>

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-primary/10 text-primary">
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-lg font-semibold">
            {contact?.name}'s {occasion.type.replace('_', ' ')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {new Date(occasion.date + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            {" · "}
            {days === 0 ? "Today!" : days === 1 ? "Tomorrow" : `${days} days away`}
          </p>
        </div>
      </div>

      {/* Status Progress */}
      <div className="bg-card rounded-xl border border-card-border p-4 mb-4" data-testid="status-progress">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Progress</h2>
        <div className="space-y-2">
          {statusSteps.map((step, i) => {
            const isComplete = i <= currentStepIdx;
            const isCurrent = i === currentStepIdx;
            return (
              <div key={step} className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                  isComplete
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {isComplete ? <Check className="w-3.5 h-3.5" /> : i + 1}
                </div>
                <span className={`text-sm ${isCurrent ? "font-medium" : isComplete ? "text-muted-foreground" : "text-muted-foreground/50"}`}>
                  {statusLabels[step]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Card */}
      {selectedCard && (
        <div className="bg-card rounded-xl border border-card-border p-4 mb-4" data-testid="selected-card">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Selected Card</h2>
          <div className="flex gap-3">
            <div className="w-20 h-28 rounded-lg overflow-hidden border border-card-border flex-shrink-0">
              <img src={selectedCard.imageFrontUrl} alt={selectedCard.title} className="w-full h-full object-cover" />
            </div>
            <div>
              <h3 className="text-sm font-medium">{selectedCard.title}</h3>
              <p className="text-xs text-muted-foreground">by {selectedCard.artistName}</p>
              <p className="text-sm font-semibold text-primary mt-1">${(selectedCard.price / 100).toFixed(2)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-2" data-testid="occasion-actions">
        {occasion.status === "upcoming" && (
          <Link href={`/shop?occasion=${occasion.id}`}>
            <Button className="w-full gap-2" data-testid="find-card-btn">
              <ShoppingBag className="w-4 h-4" />
              Find a Card
            </Button>
          </Link>
        )}

        {(occasion.status === "card_selected" || occasion.status === "ordered") && (
          <>
            <Link href={`/assistant/${occasion.contactId}?occasion=${occasion.id}`}>
              <Button className="w-full gap-2" data-testid="get-message-help-btn">
                <MessageSquare className="w-4 h-4" />
                Get Message Help
              </Button>
            </Link>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => updateStatus.mutate("written")}
              disabled={updateStatus.isPending}
              data-testid="mark-written-btn"
            >
              <PenTool className="w-4 h-4" />
              Mark as Written
            </Button>
          </>
        )}

        {occasion.status === "written" && (
          <Button
            className="w-full gap-2"
            onClick={() => updateStatus.mutate("mailed")}
            disabled={updateStatus.isPending}
            data-testid="mark-mailed-btn"
          >
            <Mail className="w-4 h-4" />
            Mark as Mailed
          </Button>
        )}

        {occasion.status === "mailed" && (
          <div className="text-center py-4">
            <div className="inline-flex p-3 rounded-full bg-green-100 dark:bg-green-900/30 mb-2">
              <Check className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-sm font-medium">Card sent!</p>
            <p className="text-xs text-muted-foreground">You made {contact?.name}'s day.</p>
          </div>
        )}
      </div>
    </div>
  );
}
