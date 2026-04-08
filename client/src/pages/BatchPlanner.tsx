import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ShoppingBag, PenTool, Mail, Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Occasion, Contact } from "@shared/schema";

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

export default function BatchPlanner() {
  const { data: occasions = [], isLoading: oLoading } = useQuery<Occasion[]>({ queryKey: ["/api/occasions"] });
  const { data: contacts = [], isLoading: cLoading } = useQuery<Contact[]>({ queryKey: ["/api/contacts"] });

  const contactMap = new Map(contacts.map(c => [c.id, c]));

  // Cards to Order: occasions with status "upcoming" and within 14 days
  const cardsToOrder = occasions
    .filter(o => o.status === "upcoming" && daysUntil(o.date) <= 14 && daysUntil(o.date) >= 0)
    .map(o => ({ ...o, days: daysUntil(o.date), contact: contactMap.get(o.contactId) }))
    .filter(o => o.contact)
    .sort((a, b) => a.days - b.days);

  // Messages to Write: occasions with card_selected or ordered but no message
  const messagesToWrite = occasions
    .filter(o => (o.status === "card_selected" || o.status === "ordered") && daysUntil(o.date) >= 0)
    .map(o => ({ ...o, days: daysUntil(o.date), contact: contactMap.get(o.contactId) }))
    .filter(o => o.contact)
    .sort((a, b) => a.days - b.days);

  // Cards to Mail: occasions with status "written"
  const cardsToMail = occasions
    .filter(o => o.status === "written" && daysUntil(o.date) >= 0)
    .map(o => ({ ...o, days: daysUntil(o.date), contact: contactMap.get(o.contactId) }))
    .filter(o => o.contact)
    .sort((a, b) => a.days - b.days);

  const isLoading = oLoading || cLoading;

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 md:ml-60">
        <Skeleton className="h-8 w-48 mb-6" />
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-32 w-full mb-4 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 md:ml-60" data-testid="batch-planner">
      <h1 className="font-display text-xl font-semibold mb-1">Batch Planner</h1>
      <p className="text-sm text-muted-foreground mb-6">Your weekly card-sending actions at a glance.</p>

      {/* Cards to Order */}
      <BatchSection
        icon={ShoppingBag}
        title="Cards to Order"
        count={cardsToOrder.length}
        emptyText="No cards to order right now"
        accentColor="text-primary bg-primary/10"
      >
        {cardsToOrder.map(o => (
          <BatchItem
            key={o.id}
            name={o.contact!.name}
            type={o.type}
            date={formatDate(o.date)}
            days={o.days}
            actionLabel="Find a Card"
            actionHref={`/shop?occasion=${o.id}`}
          />
        ))}
      </BatchSection>

      {/* Messages to Write */}
      <BatchSection
        icon={PenTool}
        title="Messages to Write"
        count={messagesToWrite.length}
        emptyText="No messages pending"
        accentColor="text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300"
      >
        {messagesToWrite.map(o => (
          <BatchItem
            key={o.id}
            name={o.contact!.name}
            type={o.type}
            date={formatDate(o.date)}
            days={o.days}
            actionLabel="Write Message"
            actionHref={`/assistant/${o.contactId}?occasion=${o.id}`}
          />
        ))}
      </BatchSection>

      {/* Cards to Mail */}
      <BatchSection
        icon={Mail}
        title="Cards to Mail"
        count={cardsToMail.length}
        emptyText="No cards ready to mail"
        accentColor="text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300"
      >
        {cardsToMail.map(o => (
          <BatchItem
            key={o.id}
            name={o.contact!.name}
            type={o.type}
            date={formatDate(o.date)}
            days={o.days}
            actionLabel="Mark Mailed"
            actionHref={`/occasions/${o.id}`}
          />
        ))}
      </BatchSection>
    </div>
  );
}

function BatchSection({ icon: Icon, title, count, emptyText, accentColor, children }: {
  icon: typeof ShoppingBag;
  title: string;
  count: number;
  emptyText: string;
  accentColor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-6" data-testid={`batch-${title.toLowerCase().replace(/\s/g, '-')}`}>
      <div className="flex items-center gap-2 mb-3">
        <div className={`p-1.5 rounded-lg ${accentColor}`}>
          <Icon className="w-4 h-4" />
        </div>
        <h2 className="text-sm font-semibold">{title}</h2>
        <Badge variant="secondary" className="text-[10px]">{count}</Badge>
      </div>
      {count === 0 ? (
        <p className="text-sm text-muted-foreground pl-9">{emptyText}</p>
      ) : (
        <div className="space-y-2">{children}</div>
      )}
    </div>
  );
}

function BatchItem({ name, type, date, days, actionLabel, actionHref }: {
  name: string;
  type: string;
  date: string;
  days: number;
  actionLabel: string;
  actionHref: string;
}) {
  return (
    <div className="flex items-center justify-between bg-card rounded-lg border border-card-border p-3 hover:shadow-sm transition-shadow">
      <div>
        <span className="text-sm font-medium">{name}</span>
        <span className="text-muted-foreground text-sm"> · {type.replace('_', ' ')}</span>
        <div className="flex items-center gap-1 mt-0.5">
          <Clock className="w-3 h-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">{date} · {days === 0 ? "Today" : `${days}d`}</span>
        </div>
      </div>
      <Link href={actionHref}>
        <Button size="sm" variant="outline" className="text-xs h-7 gap-1">
          {actionLabel}
          <ChevronRight className="w-3 h-3" />
        </Button>
      </Link>
    </div>
  );
}
