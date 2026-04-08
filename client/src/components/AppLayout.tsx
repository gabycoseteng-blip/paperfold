import { Link, useLocation } from "wouter";
import { Home, CalendarCheck, ShoppingBag, Package, ShoppingCart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";

const navItems = [
  { path: "/", label: "Dashboard", icon: Home },
  { path: "/batch", label: "Batch Planner", icon: CalendarCheck },
  { path: "/shop", label: "Shop", icon: ShoppingBag },
  { path: "/orders", label: "Orders", icon: Package },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: cart = [] } = useQuery<any[]>({ queryKey: ["/api/cart"] });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
        <Link href="/">
          <span className="font-display text-xl font-semibold text-foreground tracking-tight" data-testid="logo-wordmark">
            Paperfold Co.
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/cart">
            <button className="relative p-2 rounded-lg hover:bg-accent transition-colors" data-testid="cart-button">
              <ShoppingCart className="w-5 h-5 text-muted-foreground" />
              {cart.length > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] bg-primary text-primary-foreground" data-testid="cart-count">
                  {cart.length}
                </Badge>
              )}
            </button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-6">
        {children}
      </main>

      {/* Bottom Nav (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur border-t border-border md:hidden" data-testid="bottom-nav">
        <div className="flex items-center justify-around py-2">
          {navItems.map(item => {
            const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
            return (
              <Link key={item.path} href={item.path}>
                <button
                  className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}
                  data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </button>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop Sidebar Nav */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-56 bg-sidebar border-r border-sidebar-border flex-col pt-16 p-3 gap-1 z-40" data-testid="sidebar-nav">
        <div className="mt-2">
          {navItems.map(item => {
            const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
            return (
              <Link key={item.path} href={item.path}>
                <button
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
                  data-testid={`sidebar-${item.label.toLowerCase().replace(' ', '-')}`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </button>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
