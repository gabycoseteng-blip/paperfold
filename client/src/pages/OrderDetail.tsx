import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { ArrowLeft, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Card, Contact, Order, OrderItem } from "@shared/schema";

export default function OrderDetail() {
  const params = useParams<{ id: string }>();
  const { data: order, isLoading } = useQuery<Order & { items: OrderItem[] }>({
    queryKey: ["/api/orders", params.id],
  });
  const { data: cards = [] } = useQuery<Card[]>({ queryKey: ["/api/cards"] });
  const { data: contacts = [] } = useQuery<Contact[]>({ queryKey: ["/api/contacts"] });

  const cardMap = new Map(cards.map(c => [c.id, c]));
  const contactMap = new Map(contacts.map(c => [c.id, c]));

  if (isLoading || !order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-6 md:ml-60">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 md:ml-60" data-testid="order-detail">
      <Link href="/orders">
        <Button variant="ghost" size="sm" className="gap-1 mb-4 -ml-2 text-muted-foreground">
          <ArrowLeft className="w-4 h-4" />
          Orders
        </Button>
      </Link>

      <div className="flex items-center gap-3 mb-6">
        <h1 className="font-display text-xl font-semibold">Order #{order.id}</h1>
        <Badge className="capitalize">{order.status}</Badge>
      </div>

      <div className="space-y-3 mb-6">
        {order.items?.map((item) => {
          const card = cardMap.get(item.cardId);
          const contact = item.contactId ? contactMap.get(item.contactId) : null;
          return (
            <div key={item.id} className="flex gap-3 bg-card rounded-xl border border-card-border p-3" data-testid={`order-item-${item.id}`}>
              <div className="w-14 h-20 rounded-lg overflow-hidden border border-card-border flex-shrink-0">
                <img src={card?.imageFrontUrl || ""} alt={card?.title || ""} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium">{card?.title}</h3>
                {contact && <p className="text-xs text-muted-foreground">For {contact.name}</p>}
                <p className="text-sm font-semibold text-primary mt-1">${(item.unitPriceCents / 100).toFixed(2)}</p>
                {item.aiMessageSuggestion && (
                  <div className="mt-2 p-2 bg-muted/50 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-0.5">Message suggestion:</p>
                    <p className="text-xs italic">"{item.aiMessageSuggestion}"</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-card rounded-xl border border-card-border p-4">
        <div className="flex justify-between mb-1">
          <span className="text-sm text-muted-foreground">Placed</span>
          <span className="text-sm">{new Date(order.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
        </div>
        <div className="flex justify-between border-t border-border pt-2 mt-2">
          <span className="font-semibold">Total</span>
          <span className="font-semibold text-primary">${(order.totalCents / 100).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
