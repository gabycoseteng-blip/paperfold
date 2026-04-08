import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useSearch, Link } from "wouter";
import { ShoppingCart, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Card, Occasion, Contact } from "@shared/schema";

const categories = [
  { label: "All", value: "all" },
  { label: "Birthday", value: "birthday" },
  { label: "Thank You", value: "thank_you" },
  { label: "Just Because", value: "just_because" },
  { label: "Anniversary", value: "anniversary" },
  { label: "Congratulations", value: "congratulations" },
];

export default function Shop() {
  const { data: cards = [], isLoading } = useQuery<Card[]>({ queryKey: ["/api/cards"] });
  const { data: occasions = [] } = useQuery<Occasion[]>({ queryKey: ["/api/occasions"] });
  const { data: contacts = [] } = useQuery<Contact[]>({ queryKey: ["/api/contacts"] });
  const [filter, setFilter] = useState("all");
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const { toast } = useToast();

  // Check URL for occasion context
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const occasionIdParam = params.get("occasion");
  const filterParam = params.get("filter");

  const linkedOccasion = occasionIdParam ? occasions.find(o => o.id === Number(occasionIdParam)) : null;
  const linkedContact = linkedOccasion ? contacts.find(c => c.id === linkedOccasion.contactId) : null;

  const activeFilter = filterParam || filter;

  const filteredCards = activeFilter === "all"
    ? cards
    : cards.filter(card => {
        const cats: string[] = JSON.parse(card.category || "[]");
        const types: string[] = JSON.parse(card.occasionTypes || "[]");
        return cats.includes(activeFilter) || types.includes(activeFilter);
      });

  const addToCartMutation = useMutation({
    mutationFn: async (payload: { cardId: number; occasionId?: number; contactId?: number }) => {
      const res = await apiRequest("POST", "/api/cart", payload);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({ title: "Added to cart!", description: "Card has been added to your cart." });
      setSelectedCard(null);
    },
  });

  const chooseForOccasion = useMutation({
    mutationFn: async ({ cardId, occasionId }: { cardId: number; occasionId: number }) => {
      // Update occasion to card_selected
      await apiRequest("PATCH", `/api/occasions/${occasionId}`, { status: "card_selected", cardId });
      // Also add to cart
      const res = await apiRequest("POST", "/api/cart", {
        cardId,
        occasionId,
        contactId: linkedOccasion?.contactId,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/occasions"] });
      toast({
        title: "Card selected!",
        description: `Card chosen for ${linkedContact?.name}'s ${linkedOccasion?.type.replace('_', ' ')}.`,
      });
      setSelectedCard(null);
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 md:ml-60">
        <Skeleton className="h-8 w-32 mb-6" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} className="aspect-[5/7] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:ml-60" data-testid="shop">
      <h1 className="font-display text-xl font-semibold mb-1">Card Shop</h1>
      {linkedContact && linkedOccasion && (
        <div className="mb-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
          <p className="text-sm">
            Shopping for <span className="font-semibold">{linkedContact.name}</span>'s{" "}
            <span className="capitalize">{linkedOccasion.type.replace('_', ' ')}</span>
          </p>
        </div>
      )}

      {/* Category Filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2" data-testid="category-filters">
        {categories.map(cat => (
          <button
            key={cat.value}
            onClick={() => setFilter(cat.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeFilter === cat.value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-accent"
            }`}
            data-testid={`filter-${cat.value}`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Card Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4" data-testid="card-grid">
        {filteredCards.map(card => (
          <button
            key={card.id}
            onClick={() => setSelectedCard(card)}
            className="text-left group"
            data-testid={`card-item-${card.id}`}
          >
            <div className="aspect-[5/7] rounded-xl overflow-hidden border border-card-border bg-card shadow-sm group-hover:shadow-md transition-all">
              <img
                src={card.imageFrontUrl}
                alt={card.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="mt-2 px-0.5">
              <h3 className="text-sm font-medium truncate">{card.title}</h3>
              <p className="text-xs text-muted-foreground">{card.artistName}</p>
              <p className="text-sm font-semibold text-primary mt-0.5">${(card.price / 100).toFixed(2)}</p>
            </div>
          </button>
        ))}
      </div>

      {filteredCards.length === 0 && (
        <p className="text-center text-muted-foreground py-12">No cards found in this category.</p>
      )}

      {/* Card Detail Modal */}
      <Dialog open={!!selectedCard} onOpenChange={(open) => !open && setSelectedCard(null)}>
        <DialogContent className="max-w-md">
          {selectedCard && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display">{selectedCard.title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="aspect-[5/7] rounded-xl overflow-hidden border border-card-border">
                  <img
                    src={selectedCard.imageFrontUrl}
                    alt={selectedCard.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">by {selectedCard.artistName}</p>
                  <p className="text-sm">{selectedCard.description}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {(JSON.parse(selectedCard.category || "[]") as string[]).map(tag => (
                      <Badge key={tag} variant="secondary" className="text-[10px] capitalize">{tag}</Badge>
                    ))}
                  </div>
                  <p className="text-lg font-semibold text-primary mt-3">${(selectedCard.price / 100).toFixed(2)}</p>
                  <p className="text-[11px] text-muted-foreground">Stamp included</p>
                </div>

                <div className="flex flex-col gap-2">
                  {linkedOccasion && linkedContact ? (
                    <Button
                      onClick={() => chooseForOccasion.mutate({ cardId: selectedCard.id, occasionId: linkedOccasion.id })}
                      disabled={chooseForOccasion.isPending}
                      className="w-full gap-2"
                      data-testid="choose-for-occasion"
                    >
                      <Check className="w-4 h-4" />
                      Choose for {linkedContact.name}'s {linkedOccasion.type.replace('_', ' ')}
                    </Button>
                  ) : (
                    <Button
                      onClick={() => addToCartMutation.mutate({ cardId: selectedCard.id })}
                      disabled={addToCartMutation.isPending}
                      className="w-full gap-2"
                      data-testid="add-to-cart"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Add to Cart
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
