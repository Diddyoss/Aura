-- Aurum initial schema. Run in the Supabase SQL editor (or via supabase db push).
-- Anonymous auth must be enabled: Dashboard → Authentication → Providers → Anonymous.

-- User charts, written by the client after onboarding (owner-only via RLS).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  dob date not null,
  birth_time time,
  chart jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles: owner read" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles: owner write" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles: owner update" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- One AI daily report per user per day (written server-side with service role).
create table public.daily_reports (
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  report jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, date)
);
alter table public.daily_reports enable row level security;
create policy "daily_reports: owner read" on public.daily_reports
  for select using (auth.uid() = user_id);
-- inserts/updates only through the service role (bypasses RLS)

-- Generic AI response cache (compatibility narratives, calculator insights,
-- brand energy). Service-role only: RLS enabled with no policies.
create table public.ai_cache (
  key text primary key,
  kind text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.ai_cache enable row level security;

-- Daily AI request counter, 20/user/day enforced server-side.
-- No FK to auth.users so locally-generated ids can also be throttled.
create table public.api_usage (
  user_id uuid not null,
  date date not null,
  count int not null default 0,
  primary key (user_id, date)
);
alter table public.api_usage enable row level security;
