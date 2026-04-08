import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Package, Clock, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Order } from "@shared/schema";

const statusColors: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-blue-100 text-blue-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
};

export default function Orders() {
  const { data: orders = [], isLoading } = useQuery<Order[]>({ queryKey: ["/api/orders"] });

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-6 md:ml-60">
        <Skeleton className="h-8 w-32 mb-6" />
        {[1, 2].map(i => (
          <Skeleton key={i} className="h-20 w-full mb-3 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 md:ml-60" data-testid="orders-page">
      <h1 className="font-display text-xl font-semibold mb-6">Order History</h1>

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex p-4 rounded-full bg-muted mb-4">
            <Package className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">No orders yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {[...orders].reverse().map(order => (
            <Link key={order.id} href={`/orders/${order.id}`}>
              <div
                className="bg-card rounded-xl border border-card-border p-4 hover:shadow-sm transition-shadow flex items-center justify-between cursor-pointer"
                data-testid={`order-${order.id}`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium">Order #{order.id}</span>
                    <Badge variant="secondary" className={`text-[10px] ${statusColors[order.status] || ""}`}>
                      {order.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    <span className="ml-2 font-medium text-foreground">${(order.totalCents / 100).toFixed(2)}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
