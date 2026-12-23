create extension if not exists "pgcrypto";

create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  role text,
  bio text,
  location text,
  profile_image_url text,
  resume_url text,
  email text,
  updated_at timestamp with time zone default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  description text,
  image_url text,
  shot_label text,
  tech_stack text[],
  live_url text,
  case_study_url text,
  github_url text,
  display_order int default 0,
  is_featured boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.projects
add column if not exists shot_label text,
add column if not exists case_study_url text;

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  message text not null,
  status text default 'unread',
  created_at timestamp with time zone default now(),
  replied_at timestamp with time zone
);

create table if not exists public.message_replies (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references public.contact_messages(id) on delete cascade,
  reply_body text not null,
  sent_to text not null,
  sent_at timestamp with time zone default now()
);

insert into storage.buckets (id, name, public)
values ('portfolio-images', 'portfolio-images', true)
on conflict (id) do update set public = true;

-- Speeds up loading a message together with its replies (foreign keys are not indexed automatically).
create index if not exists message_replies_message_id_idx on public.message_replies (message_id);

-- Row Level Security
-- The browser never reads these tables directly: every request goes through the
-- Express API, which uses the service-role key (that key bypasses RLS). The anon key
-- ships in the public JavaScript, so without the lines below anyone holding it could
-- read contact messages or edit projects through Supabase's Data API.
-- RLS with no policies, plus revoked table grants, closes that path for anon and
-- signed-in users. If the browser ever needs direct reads, grant SELECT on that table
-- and add a policy for it.
alter table public.profile enable row level security;
alter table public.projects enable row level security;
alter table public.contact_messages enable row level security;
alter table public.message_replies enable row level security;

revoke all on table public.profile, public.projects, public.contact_messages, public.message_replies
  from anon, authenticated;
