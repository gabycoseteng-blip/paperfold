import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Card, Contact } from "@shared/schema";
import { Link } from "wouter";

export default function Cart() {
  const { data: cartItems = [], isLoading: cartLoading } = useQuery<any[]>({ queryKey: ["/api/cart"] });
  const { data: cards = [] } = useQuery<Card[]>({ queryKey: ["/api/cards"] });
  const { data: contacts = [] } = useQuery<Contact[]>({ queryKey: ["/api/contacts"] });
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const cardMap = new Map(cards.map(c => [c.id, c]));
  const contactMap = new Map(contacts.map(c => [c.id, c]));

  const enrichedItems = cartItems.map((item, idx) => ({
    ...item,
    index: idx,
    card: cardMap.get(item.cardId),
    contact: item.contactId ? contactMap.get(item.contactId) : null,
  }));

  const totalCents = enrichedItems.reduce((sum, item) => sum + (item.card?.price || 0), 0);

  const removeFromCart = useMutation({
    mutationFn: async (index: number) => {
      const res = await apiRequest("DELETE", `/api/cart/${index}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
  });

  const placeOrder = useMutation({
    mutationFn: async () => {
      const items = enrichedItems.map(item => ({
        cardId: item.cardId,
        occasionId: item.occasionId || null,
        contactId: item.contactId || null,
        unitPriceCents: item.card?.price || 0,
      }));
      const res = await apiRequest("POST", "/api/orders", { items, totalCents });
      return res.json();
    },
    onSuccess: (data) => {
      // Clear cart
      apiRequest("DELETE", "/api/cart").then(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
        queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
        queryClient.invalidateQueries({ queryKey: ["/api/occasions"] });
        toast({
          title: "Order placed!",
          description: "Your cards are on the way. Don't forget to write your messages!",
        });
        setLocation(`/orders`);
      });
    },
  });

  if (cartLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-6 md:ml-60">
        <Skeleton className="h-8 w-32 mb-6" />
        {[1, 2].map(i => (
          <Skeleton key={i} className="h-24 w-full mb-3 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 md:ml-60" data-testid="cart-page">
      <h1 className="font-display text-xl font-semibold mb-6">Your Cart</h1>

      {enrichedItems.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex p-4 rounded-full bg-muted mb-4">
            <ShoppingBag className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground mb-4">Your cart is empty</p>
          <Link href="/shop">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Browse Cards
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3 mb-6">
            {enrichedItems.map(item => (
              <div
                key={item.index}
                className="flex gap-3 bg-card rounded-xl border border-card-border p-3"
                data-testid={`cart-item-${item.index}`}
              >
                <div className="w-16 h-22 rounded-lg overflow-hidden border border-card-border flex-shrink-0">
                  <img
                    src={item.card?.imageFrontUrl || ""}
                    alt={item.card?.title || "Card"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium truncate">{item.card?.title}</h3>
                  {item.contact && (
                    <p className="text-xs text-muted-foreground">For {item.contact.name}</p>
                  )}
                  <p className="text-sm font-semibold text-primary mt-1">
                    ${((item.card?.price || 0) / 100).toFixed(2)}
                  </p>
                </div>
                <button
                  onClick={() => removeFromCart.mutate(item.index)}
                  className="p-1.5 text-muted-foreground hover:text-destructive transition-colors self-start"
                  data-testid={`remove-item-${item.index}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="bg-card rounded-xl border border-card-border p-4 mb-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-muted-foreground">Subtotal ({enrichedItems.length} {enrichedItems.length === 1 ? "card" : "cards"})</span>
              <span className="text-sm font-medium">${(totalCents / 100).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs text-muted-foreground">Stamp included with each card</span>
            </div>
            <div className="border-t border-border pt-3 flex justify-between items-center">
              <span className="font-semibold">Total</span>
              <span className="text-lg font-semibold text-primary">${(totalCents / 100).toFixed(2)}</span>
            </div>
          </div>

          <Button
            onClick={() => placeOrder.mutate()}
            disabled={placeOrder.isPending}
            className="w-full h-11 text-sm font-semibold"
            data-testid="place-order"
          >
            {placeOrder.isPending ? "Placing Order..." : "Place Order"}
          </Button>
          <p className="text-[11px] text-center text-muted-foreground mt-2">
            Mock checkout — no real payment processed
          </p>
        </>
      )}
    </div>
  );
}
