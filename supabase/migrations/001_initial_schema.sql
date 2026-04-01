-- Paperfold Co. initial schema

create table if not exists friends (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  birthday date not null,
  relationship text,
  instagram text,
  notes text,
  color_index int default 0,
  created_at timestamptz default now()
);

create table if not exists card_designs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_cents int not null,
  tags text[] default '{}',
  image_url text,
  description text,
  is_3d boolean default false,
  created_at timestamptz default now()
);

create table if not exists card_orders (
  id uuid primary key default gen_random_uuid(),
  friend_id uuid references friends(id) on delete set null,
  card_design_id uuid references card_designs(id) on delete set null,
  status text default 'placed',
  quantity int default 1,
  ordered_at timestamptz default now(),
  mailed_at timestamptz
);

create table if not exists reminders (
  id uuid primary key default gen_random_uuid(),
  friend_id uuid references friends(id) on delete cascade,
  type text not null check (type in ('order', 'mail', 'birthday')),
  due_date date not null,
  completed boolean default false,
  gcal_event_id text
);
