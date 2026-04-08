import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Cake, Heart, Gift, Clock, ChevronRight, Sparkles, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Occasion, Contact } from "@shared/schema";

const occasionIcons: Record<string, typeof Cake> = {
  birthday: Cake,
  anniversary: Heart,
  thank_you: Gift,
  just_because: Sparkles,
  holiday: Gift,
  custom: Gift,
  congratulations: Sparkles,
};

const statusLabels: Record<string, { label: string; color: string }> = {
  upcoming: { label: "No card yet", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" },
  card_selected: { label: "Card selected", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" },
  ordered: { label: "Ordered", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300" },
  written: { label: "Message written", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" },
  mailed: { label: "Mailed ✓", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" },
  skipped: { label: "Skipped", color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
};

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getNextAction(occasion: Occasion, days: number): { label: string; href: string } {
  if (occasion.status === "upcoming") {
    return { label: "Find a Card", href: `/shop?occasion=${occasion.id}` };
  }
  if (occasion.status === "card_selected" || occasion.status === "ordered") {
    return { label: "Get Message Help", href: `/assistant/${occasion.contactId}?occasion=${occasion.id}` };
  }
  if (occasion.status === "written") {
    return { label: "Mark as Mailed", href: `/occasions/${occasion.id}` };
  }
  return { label: "View", href: `/occasions/${occasion.id}` };
}

export default function Dashboard() {
  const { data: occasions = [], isLoading: oLoading } = useQuery<Occasion[]>({ queryKey: ["/api/occasions"] });
  const { data: contacts = [], isLoading: cLoading } = useQuery<Contact[]>({ queryKey: ["/api/contacts"] });

  const contactMap = new Map(contacts.map(c => [c.id, c]));

  // Group occasions by urgency
  const now = new Date();
  const activeOccasions = occasions.filter(o => o.status !== "mailed" && o.status !== "skipped");

  const thisWeek: (Occasion & { days: number; contact: Contact })[] = [];
  const next2Weeks: (Occasion & { days: number; contact: Contact })[] = [];
  const comingUp: (Occasion & { days: number; contact: Contact })[] = [];

  activeOccasions.forEach(o => {
    const days = daysUntil(o.date);
    const contact = contactMap.get(o.contactId);
    if (!contact || days < 0) return;
    const enriched = { ...o, days, contact };
    if (days <= 7) thisWeek.push(enriched);
    else if (days <= 14) next2Weeks.push(enriched);
    else if (days <= 45) comingUp.push(enriched);
  });

  const isLoading = oLoading || cLoading;

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 md:ml-60">
        <Skeleton className="h-8 w-48 mb-6" />
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-24 w-full mb-3 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 md:ml-60" data-testid="dashboard">
      <h1 className="font-display text-xl font-semibold mb-6">Upcoming Occasions</h1>

      {thisWeek.length === 0 && next2Weeks.length === 0 && comingUp.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {thisWeek.length > 0 && (
            <OccasionGroup label="This Week" occasions={thisWeek} urgent />
          )}
          {next2Weeks.length > 0 && (
            <OccasionGroup label="Next 2 Weeks" occasions={next2Weeks} />
          )}
          {comingUp.length > 0 && (
            <OccasionGroup label="Coming Up" occasions={comingUp} />
          )}
        </>
      )}
    </div>
  );
}

function OccasionGroup({ label, occasions, urgent }: {
  label: string;
  occasions: (Occasion & { days: number; contact: Contact })[];
  urgent?: boolean;
}) {
  return (
    <div className="mb-6" data-testid={`group-${label.toLowerCase().replace(/\s/g, '-')}`}>
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">{label}</h2>
      <div className="space-y-3">
        {occasions.map(o => (
          <OccasionCard key={o.id} occasion={o} urgent={urgent} />
        ))}
      </div>
    </div>
  );
}

function OccasionCard({ occasion, urgent }: {
  occasion: Occasion & { days: number; contact: Contact };
  urgent?: boolean;
}) {
  const Icon = occasionIcons[occasion.type] || Gift;
  const status = statusLabels[occasion.status] || statusLabels.upcoming;
  const action = getNextAction(occasion, occasion.days);

  return (
    <div
      className={`bg-card rounded-xl border border-card-border shadow-sm p-4 transition-all hover:shadow-md ${urgent ? "border-l-4 border-l-primary" : ""}`}
      data-testid={`occasion-card-${occasion.id}`}
    >
      <div className="flex items-start gap-3">
        <div className={`mt-0.5 p-2 rounded-lg ${urgent ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Link href={`/contacts/${occasion.contact.id}`}>
              <span className="font-medium text-sm hover:underline" data-testid={`contact-name-${occasion.id}`}>
                {occasion.contact.name}
              </span>
            </Link>
            <span className="text-muted-foreground text-sm">·</span>
            <span className="text-sm text-muted-foreground capitalize">{occasion.type.replace('_', ' ')}</span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDate(occasion.date)} · {occasion.days === 0 ? "Today!" : occasion.days === 1 ? "Tomorrow" : `${occasion.days} days`}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary" className={`text-[10px] ${status.color}`} data-testid={`status-${occasion.id}`}>
              {status.label}
            </Badge>
            <Link href={action.href}>
              <Button size="sm" variant={urgent ? "default" : "outline"} className="text-xs h-7 gap-1" data-testid={`action-${occasion.id}`}>
                {action.label}
                <ChevronRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12" data-testid="empty-state">
      <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
        <Sparkles className="w-8 h-8 text-primary" />
      </div>
      <h2 className="font-display text-lg font-semibold mb-2">All caught up!</h2>
      <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
        No upcoming occasions in the next month. Why not surprise someone?
      </p>
      <Link href="/shop?filter=just_because">
        <Button className="gap-2" data-testid="surprise-someone-btn">
          <Gift className="w-4 h-4" />
          Send a Just Because Card
          <ArrowRight className="w-4 h-4" />
        </Button>
      </Link>
    </div>
  );
}
