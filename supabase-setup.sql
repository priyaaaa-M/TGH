-- The Girlfriend Hour - LIVE 2026 testimonial wall
-- Run once in the Supabase SQL Editor (project -> SQL -> New query -> paste -> Run)

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Anonymous',
  role text not null default 'Participant',
  quote text not null,
  emoji text not null default '💜',
  event text not null default 'LIVE 2026',
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;

-- Anyone can read testimonials that are not hidden (the public wall)
create policy "public read visible testimonials"
  on public.testimonials for select
  to anon
  using (hidden = false);

-- Anyone can submit, with basic sanity limits
create policy "public submit testimonial"
  on public.testimonials for insert
  to anon
  with check (
    char_length(quote) between 1 and 500
    and char_length(name) <= 60
    and char_length(emoji) <= 8
  );

-- No anon update or delete.
-- To remove a bad entry: Supabase Table Editor -> testimonials -> set hidden = true.

-- LIVE 2026 group submissions (same fields as the group form)
create table if not exists public.live_groups (
  id uuid primary key default gen_random_uuid(),
  group_name text not null,
  tagline text not null default '',
  activity text not null default '',
  script text not null default '',
  hero_image text not null default '',
  members jsonb not null default '[]'::jsonb,
  gallery jsonb not null default '[]'::jsonb,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.live_groups enable row level security;

create policy "public read visible live groups"
  on public.live_groups for select to anon
  using (hidden = false);

create policy "public submit live group"
  on public.live_groups for insert to anon
  with check (
    char_length(group_name) between 1 and 80
    and char_length(tagline) <= 160
    and char_length(activity) <= 80
    and char_length(script) <= 4000
    and jsonb_array_length(members) <= 20
    and jsonb_array_length(gallery) <= 20
  );
