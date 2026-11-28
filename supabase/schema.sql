-- Transport Sahayak — Supabase Schema
-- Paste and run this script in Supabase Dashboard -> SQL Editor

-- 1. Complaints Table
create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  req_id text not null unique,
  reporter_name text not null default '',
  tl_number text not null,
  transporter_name text not null default '',
  ro_code text not null default '',
  ro_name text not null,
  sales_officer text not null default '',
  category text not null,
  description text not null default '',
  status text not null default 'open' check (status in ('open', 'in-progress', 'resolved')),
  officer_note text not null default '',
  created_at bigint not null
);

-- 2. Driver & Helper Change (Gate Clearance) Requests
create table if not exists public.dhc_requests (
  id uuid primary key default gen_random_uuid(),
  req_id text not null unique,
  transporter text not null,
  dealer_name text not null default '',
  tl_number text not null,
  change_summary text not null,
  reason text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved')),
  approved_by text,
  approved_at bigint,
  created_at bigint not null
);

-- 3. Depot Feedback
create table if not exists public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  rating int not null check (rating between 1 and 5),
  is_anonymous boolean not null default false,
  user_name text not null default 'Anonymous',
  user_mobile text not null default '',
  officer_feedback text not null default '',
  depot_suggestion text not null default '',
  created_at bigint not null
);

-- 4. Master Data Store (ROs, Sales Officers, Depot Officers, Tank Lorries, Transporters)
create table if not exists public.master_data (
  key text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

-- Indexes for faster ordering
create index if not exists idx_complaints_created_at on public.complaints (created_at desc);
create index if not exists idx_dhc_requests_created_at on public.dhc_requests (created_at desc);
create index if not exists idx_feedbacks_created_at on public.feedbacks (created_at desc);

-- Enable Row Level Security with public anon policies for the Transport Sahayak PWA
alter table public.complaints enable row level security;
alter table public.dhc_requests enable row level security;
alter table public.feedbacks enable row level security;
alter table public.master_data enable row level security;

drop policy if exists "Allow public read/insert/update complaints" on public.complaints;
create policy "Allow public read/insert/update complaints"
  on public.complaints for all
  using (true)
  with check (true);

drop policy if exists "Allow public read/insert/update dhc_requests" on public.dhc_requests;
create policy "Allow public read/insert/update dhc_requests"
  on public.dhc_requests for all
  using (true)
  with check (true);

drop policy if exists "Allow public read/insert feedbacks" on public.feedbacks;
create policy "Allow public read/insert feedbacks"
  on public.feedbacks for all
  using (true)
  with check (true);

drop policy if exists "Allow public read/write master_data" on public.master_data;
create policy "Allow public read/write master_data"
  on public.master_data for all
  using (true)
  with check (true);

-- Grant table privileges to anon and authenticated roles (required for sb_publishable_ keys)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.complaints to anon, authenticated;
grant select, insert, update, delete on public.dhc_requests to anon, authenticated;
grant select, insert, update, delete on public.feedbacks to anon, authenticated;
grant select, insert, update, delete on public.master_data to anon, authenticated;
