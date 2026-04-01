export interface Friend {
  id: string;
  name: string;
  birthday: string; // ISO date string
  relationship: string;
  instagram: string;
  notes: string;
  color_index: number;
  created_at: string;
}

export interface CardDesign {
  id: string;
  name: string;
  price_cents: number;
  tags: string[];
  image_url: string;
  description: string;
  is_3d: boolean;
}

export interface CardOrder {
  id: string;
  friend_id: string | null;
  card_design_id: string | null;
  status: string;
  quantity: number;
  ordered_at: string;
  mailed_at: string | null;
  // joined fields
  friend_name?: string;
  card_name?: string;
}

export interface ReminderStep {
  type: 'order' | 'write' | 'mail' | 'birthday';
  label: string;
  date: string;
  daysAway: number;
  status: 'done' | 'urgent' | 'upcoming';
  completed: boolean;
}

export interface CartItem {
  design: CardDesign;
  quantity: number;
  forFriends: string[]; // friend IDs
}

export type TabType = 'profile' | 'planner' | 'assistant';
