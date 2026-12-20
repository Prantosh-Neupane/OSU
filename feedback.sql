-- Run once in the Supabase SQL Editor for a new project.
begin;
create table public.course_reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text check (length(name) <= 60),
  term text not null check (term in ('Fall 2026','Spring 2027')),
  rating text check (rating in ('1 / 5','2 / 5','3 / 5','4 / 5','5 / 5')),
  body text not null check (length(trim(body)) between 1 and 1000),
  approved boolean not null default false
);
create table public.private_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text check (length(name) <= 80),
  subject text check (length(subject) <= 100),
  body text not null check (length(trim(body)) between 1 and 1000)
);
alter table public.course_reviews enable row level security;
alter table public.private_messages enable row level security;
revoke all on public.course_reviews, public.private_messages from public, anon, authenticated;
grant insert (name,term,rating,body), select on public.course_reviews to anon;
grant insert (name,subject,body) on public.private_messages to anon;
create policy submit_review on public.course_reviews for insert to anon with check (approved = false);
create policy read_published on public.course_reviews for select to anon using (approved = true);
create policy submit_message on public.private_messages for insert to anon with check (true);
commit;
