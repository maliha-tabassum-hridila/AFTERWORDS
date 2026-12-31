-- AFTERWORDS — Production Supabase Schema
-- Run this migration in your Supabase SQL Editor.
-- Enable Anonymous Sign-Ins under Authentication -> Providers -> Anonymous Sign-Ins.

create extension if not exists pgcrypto;

-- 1. Core tables
create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text check (title is null or char_length(title) <= 120),
  body text not null check (char_length(trim(body)) >= 1 and char_length(body) <= 8000),
  mood text check (
    mood is null or mood in (
      'Hopeful',
      'Heartbroken',
      'Grateful',
      'Lonely',
      'Confused',
      'Happy',
      'Nostalgic',
      'Just needed to write'
    )
  ),
  status text not null default 'published' check (status in ('published', 'hidden', 'deleted')),
  created_at timestamptz not null default now()
);

create index if not exists letters_owner_idx on public.letters(owner_id, created_at desc);
create index if not exists letters_status_idx on public.letters(status, created_at desc);

create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  letter_id uuid not null references public.letters(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade, -- letter owner (for fast private inbox)
  replier_id uuid not null references auth.users(id) on delete cascade, -- never returned to any client
  body text not null check (char_length(trim(body)) >= 1 and char_length(body) <= 200),
  status text not null default 'visible' check (status in ('visible', 'hidden')),
  created_at timestamptz not null default now(),
  unique (letter_id, replier_id)
);

create index if not exists replies_owner_idx on public.replies(owner_id, created_at desc);
create index if not exists replies_letter_idx on public.replies(letter_id);

create table if not exists public.saved_letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  letter_id uuid not null references public.letters(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, letter_id)
);

create index if not exists saved_letters_user_idx on public.saved_letters(user_id, created_at desc);

create table if not exists public.daily_reads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  letter_id uuid not null references public.letters(id) on delete cascade,
  read_date date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  unique (user_id, letter_id, read_date)
);

create index if not exists daily_reads_user_date_idx on public.daily_reads(user_id, read_date);

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('letter', 'reply')),
  target_id uuid not null,
  reason text not null check (char_length(trim(reason)) >= 3 and char_length(reason) <= 300),
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);

-- 2. Enable Row Level Security on every table
alter table public.letters enable row level security;
alter table public.replies enable row level security;
alter table public.saved_letters enable row level security;
alter table public.daily_reads enable row level security;
alter table public.content_reports enable row level security;

-- 3. Strict RLS policies (no public SELECT exposing owner_id or replier_id)
drop policy if exists "Owners can view their own letters" on public.letters;
create policy "Owners can view their own letters"
  on public.letters for select
  to authenticated
  using (owner_id = auth.uid() and status <> 'deleted');

drop policy if exists "Owners can insert their own letters" on public.letters;
create policy "Owners can insert their own letters"
  on public.letters for insert
  to authenticated
  with check (owner_id = auth.uid());

drop policy if exists "Owners can update or soft-delete their own letters" on public.letters;
create policy "Owners can update or soft-delete their own letters"
  on public.letters for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "Owners can delete their own letters" on public.letters;
create policy "Owners can delete their own letters"
  on public.letters for delete
  to authenticated
  using (owner_id = auth.uid());

drop policy if exists "Letter owners can read replies sent to their letters" on public.replies;
create policy "Letter owners can read replies sent to their letters"
  on public.replies for select
  to authenticated
  using (owner_id = auth.uid() and status = 'visible');

drop policy if exists "Users manage their own saved letters" on public.saved_letters;
create policy "Users manage their own saved letters"
  on public.saved_letters for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Users can view their own daily reads" on public.daily_reads;
create policy "Users can view their own daily reads"
  on public.daily_reads for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Users can submit reports" on public.content_reports;
create policy "Users can submit reports"
  on public.content_reports for insert
  to authenticated
  with check (reporter_id = auth.uid());

-- 4. Safe RPC: List sky planes without exposing letter body or owner_id
create or replace function public.get_sky_planes(p_limit integer default 12)
returns table (
  id uuid,
  mood text,
  already_read_today boolean,
  is_saved boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'utc')::date;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  return query
  select
    l.id,
    l.mood,
    exists (
      select 1 from public.daily_reads dr
      where dr.user_id = v_uid and dr.letter_id = l.id and dr.read_date = v_today
    ) as already_read_today,
    exists (
      select 1 from public.saved_letters sl
      where sl.user_id = v_uid and sl.letter_id = l.id
    ) as is_saved
  from public.letters l
  where l.status = 'published'
    and l.owner_id <> v_uid
  order by
    exists (
      select 1 from public.daily_reads dr
      where dr.user_id = v_uid and dr.letter_id = l.id and dr.read_date = v_today
    ) asc,
    l.created_at desc
  limit greatest(1, least(p_limit, 24));
end;
$$;

-- 5. Safe RPC: Daily reading status
create or replace function public.get_daily_read_status()
returns table (
  reads_used integer,
  daily_limit integer,
  read_date date
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'utc')::date;
  v_count integer;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select count(*)::integer into v_count
  from public.daily_reads dr
  where dr.user_id = v_uid and dr.read_date = v_today;

  return query select v_count, 5, v_today;
end;
$$;

-- 6. Safe RPC: Atomically open a sky letter enforcing 5 unique reads/day
create or replace function public.open_sky_letter(p_letter_id uuid)
returns table (
  id uuid,
  title text,
  body text,
  mood text,
  created_at timestamptz,
  is_saved boolean,
  has_replied boolean,
  reads_used integer,
  daily_limit integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'utc')::date;
  v_already_read boolean;
  v_count integer;
  v_letter public.letters%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  -- Serialize per-user daily read checks
  perform pg_advisory_xact_lock(hashtext(v_uid::text || v_today::text));

  select * into v_letter
  from public.letters l
  where l.id = p_letter_id and l.status = 'published';

  if not found then
    raise exception 'LETTER_NOT_FOUND';
  end if;

  if v_letter.owner_id = v_uid then
    -- Owners can open their own letter without spending a read
    select count(*)::integer into v_count
    from public.daily_reads dr
    where dr.user_id = v_uid and dr.read_date = v_today;
  else
    select exists (
      select 1 from public.daily_reads dr
      where dr.user_id = v_uid and dr.letter_id = p_letter_id and dr.read_date = v_today
    ) into v_already_read;

    if not v_already_read then
      select count(*)::integer into v_count
      from public.daily_reads dr
      where dr.user_id = v_uid and dr.read_date = v_today;

      if v_count >= 5 then
        raise exception 'DAILY_LIMIT_REACHED';
      end if;

      insert into public.daily_reads (user_id, letter_id, read_date)
      values (v_uid, p_letter_id, v_today)
      on conflict (user_id, letter_id, read_date) do nothing;

      v_count := v_count + 1;
    else
      select count(*)::integer into v_count
      from public.daily_reads dr
      where dr.user_id = v_uid and dr.read_date = v_today;
    end if;
  end if;

  return query
  select
    v_letter.id,
    v_letter.title,
    v_letter.body,
    v_letter.mood,
    v_letter.created_at,
    exists (
      select 1 from public.saved_letters sl
      where sl.user_id = v_uid and sl.letter_id = v_letter.id
    ) as is_saved,
    exists (
      select 1 from public.replies r
      where r.letter_id = v_letter.id and r.replier_id = v_uid
    ) as has_replied,
    v_count,
    5;
end;
$$;

-- 7. Safe RPC: Submit a short anonymous reply without revealing replier identity
create or replace function public.submit_anonymous_reply(p_letter_id uuid, p_body text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
  v_clean text := trim(p_body);
  v_recent_count integer;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if char_length(v_clean) < 1 or char_length(v_clean) > 200 then
    raise exception 'INVALID_REPLY_LENGTH';
  end if;

  -- Basic rate limit: max 10 replies per hour per anonymous identity
  select count(*)::integer into v_recent_count
  from public.replies
  where replier_id = v_uid and created_at > now() - interval '1 hour';

  if v_recent_count >= 10 then
    raise exception 'RATE_LIMIT_EXCEEDED';
  end if;

  select owner_id into v_owner
  from public.letters
  where id = p_letter_id and status = 'published';

  if not found then
    raise exception 'LETTER_NOT_FOUND';
  end if;

  if v_owner = v_uid then
    raise exception 'CANNOT_REPLY_OWN';
  end if;

  insert into public.replies (letter_id, owner_id, replier_id, body)
  values (p_letter_id, v_owner, v_uid, v_clean);

  return true;
end;
$$;

-- 8. Safe RPC: Retrieve the current user's private saved letters (never exposing owner_id)
create or replace function public.get_saved_letters()
returns table (
  id uuid,
  title text,
  body text,
  mood text,
  created_at timestamptz,
  saved_at timestamptz,
  has_replied boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  return query
  select
    l.id,
    l.title,
    l.body,
    l.mood,
    l.created_at,
    sl.created_at as saved_at,
    exists (
      select 1 from public.replies r
      where r.letter_id = l.id and r.replier_id = v_uid
    ) as has_replied
  from public.saved_letters sl
  join public.letters l on l.id = sl.letter_id
  where sl.user_id = v_uid and l.status = 'published'
  order by sl.created_at desc;
end;
$$;

-- 9. Safe RPC: Retrieve anonymous replies to the current user's letters (never exposing replier_id)
create or replace function public.get_my_replies()
returns table (
  id uuid,
  letter_id uuid,
  letter_title text,
  body text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  return query
  select
    r.id,
    r.letter_id,
    l.title as letter_title,
    r.body,
    r.created_at
  from public.replies r
  join public.letters l on l.id = r.letter_id
  where r.owner_id = v_uid and r.status = 'visible' and l.status <> 'deleted'
  order by r.created_at desc;
end;
$$;

-- 10. Safe RPC: List current user's sent letters with reply counts
create or replace function public.get_my_letters()
returns table (
  id uuid,
  title text,
  body text,
  mood text,
  created_at timestamptz,
  reply_count integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  return query
  select
    l.id,
    l.title,
    l.body,
    l.mood,
    l.created_at,
    (
      select count(*)::integer
      from public.replies r
      where r.letter_id = l.id and r.status = 'visible'
    ) as reply_count
  from public.letters l
  where l.owner_id = v_uid and l.status <> 'deleted'
  order by l.created_at desc;
end;
$$;

-- 11. Explicit grants so PostgREST can access tables and RPCs for anonymous authenticated sessions
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on table public.letters to authenticated;
grant select on table public.replies to authenticated;
grant select, insert, delete on table public.saved_letters to authenticated;
grant select on table public.daily_reads to authenticated;
grant insert on table public.content_reports to authenticated;

grant execute on function public.get_sky_planes(integer) to authenticated;
grant execute on function public.get_daily_read_status() to authenticated;
grant execute on function public.open_sky_letter(uuid) to authenticated;
grant execute on function public.submit_anonymous_reply(uuid, text) to authenticated;
grant execute on function public.get_saved_letters() to authenticated;
grant execute on function public.get_my_replies() to authenticated;
grant execute on function public.get_my_letters() to authenticated;

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
