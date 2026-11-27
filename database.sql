-- Starter schema for Supabase/PostgreSQL.
-- Run only after creating a Supabase project and reviewing the security policies.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.credit_balances (
  user_id uuid primary key references auth.users(id) on delete cascade,
  free_credits integer not null default 3 check (free_credits >= 0),
  paid_credits integer not null default 0 check (paid_credits >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.video_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_type text not null check (job_type in ('image_to_video','text_to_video','slideshow')),
  status text not null default 'queued' check (status in ('queued','processing','completed','failed')),
  output_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.plans (
  id bigint generated always as identity primary key,
  name text not null,
  price_inr integer not null check (price_inr >= 0),
  credits integer not null check (credits >= 0),
  active boolean not null default true
);

alter table public.profiles enable row level security;
alter table public.credit_balances enable row level security;
alter table public.video_jobs enable row level security;
alter table public.plans enable row level security;

-- Users may read/update only their own profile. Add carefully reviewed policies
-- and server-side admin authorization before connecting a real frontend.
create policy "read own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy "update own profile" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "read own credits" on public.credit_balances
  for select to authenticated using (auth.uid() = user_id);
create policy "read own video jobs" on public.video_jobs
  for select to authenticated using (auth.uid() = user_id);
create policy "create own video jobs" on public.video_jobs
  for insert to authenticated with check (auth.uid() = user_id);
-- Do not expose service-role keys or allow client-side users to edit credits/prices.
