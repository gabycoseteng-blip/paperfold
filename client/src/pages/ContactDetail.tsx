import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { ArrowLeft, MapPin, Calendar, Heart, User, MessageSquare, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Contact, Occasion } from "@shared/schema";

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "Not set";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
}

const relationshipColors: Record<string, string> = {
  family: "bg-rose-100 text-rose-700",
  friend: "bg-blue-100 text-blue-700",
  partner: "bg-pink-100 text-pink-700",
  colleague: "bg-slate-100 text-slate-700",
  client: "bg-amber-100 text-amber-700",
  other: "bg-gray-100 text-gray-600",
};

export default function ContactDetail() {
  const params = useParams<{ id: string }>();
  const { data: contact, isLoading } = useQuery<Contact>({ queryKey: ["/api/contacts", params.id] });
  const { data: occasions = [] } = useQuery<Occasion[]>({ queryKey: ["/api/occasions"] });

  const contactOccasions = occasions.filter(o => o.contactId === Number(params.id));

  if (isLoading || !contact) {
    return (
      <div className="max-w-lg mx-auto px-4 py-6 md:ml-60">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  const address = contact.address ? JSON.parse(contact.address) : null;
  const preferences = contact.preferences ? JSON.parse(contact.preferences) : null;

  return (
    <div className="max-w-lg mx-auto px-4 py-6 md:ml-60" data-testid="contact-detail">
      <Link href="/">
        <Button variant="ghost" size="sm" className="gap-1 mb-4 -ml-2 text-muted-foreground">
          <ArrowLeft className="w-4 h-4" />
          Dashboard
        </Button>
      </Link>

      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          <User className="w-7 h-7" />
        </div>
        <div>
          <h1 className="font-display text-xl font-semibold" data-testid="contact-name">{contact.name}</h1>
          <Badge variant="secondary" className={`text-[10px] capitalize ${relationshipColors[contact.relationshipType] || ""}`}>
            {contact.relationshipType}
          </Badge>
        </div>
      </div>

      {/* Info Cards */}
      <div className="space-y-3 mb-6">
        {/* Birthday */}
        <div className="bg-card rounded-xl border border-card-border p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            <Calendar className="w-3.5 h-3.5" />
            Birthday
          </div>
          <p className="text-sm font-medium">{formatDate(contact.birthday)}</p>
        </div>

        {/* Anniversary */}
        {contact.anniversary && (
          <div className="bg-card rounded-xl border border-card-border p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              <Heart className="w-3.5 h-3.5" />
              Anniversary
            </div>
            <p className="text-sm font-medium">{formatDate(contact.anniversary)}</p>
          </div>
        )}

        {/* Notes */}
        {contact.notes && (
          <div className="bg-card rounded-xl border border-card-border p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Notes</div>
            <p className="text-sm leading-relaxed">{contact.notes}</p>
          </div>
        )}

        {/* Preferences */}
        {preferences?.interests && (
          <div className="bg-card rounded-xl border border-card-border p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Interests</div>
            <div className="flex flex-wrap gap-1.5">
              {preferences.interests.map((interest: string) => (
                <Badge key={interest} variant="secondary" className="text-[10px] capitalize">{interest}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Address */}
        {address && (
          <div className="bg-card rounded-xl border border-card-border p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              <MapPin className="w-3.5 h-3.5" />
              Address
            </div>
            <p className="text-sm">{address.street}</p>
            <p className="text-sm text-muted-foreground">{address.city}, {address.state} {address.zip}</p>
          </div>
        )}
      </div>

      {/* Occasions */}
      {contactOccasions.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Occasions</h2>
          <div className="space-y-2">
            {contactOccasions.map(o => (
              <Link key={o.id} href={`/occasions/${o.id}`}>
                <div className="flex items-center justify-between bg-card rounded-lg border border-card-border p-3 hover:shadow-sm transition-shadow cursor-pointer" data-testid={`contact-occasion-${o.id}`}>
                  <div>
                    <span className="text-sm font-medium capitalize">{o.type.replace('_', ' ')}</span>
                    <span className="text-xs text-muted-foreground ml-2">{formatDate(o.date)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-[10px] capitalize">{o.status.replace('_', ' ')}</Badge>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* AI Assistant CTA */}
      <Link href={`/assistant/${contact.id}`}>
        <Button variant="outline" className="w-full gap-2" data-testid="open-assistant">
          <MessageSquare className="w-4 h-4" />
          Get Card & Message Help
        </Button>
      </Link>
    </div>
  );
}
