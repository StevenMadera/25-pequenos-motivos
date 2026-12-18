create table if not exists public.day13_photobooth_submissions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.visitor_sessions(session_id) on delete cascade,
  photo_paths text[] not null check (array_length(photo_paths, 1) = 4),
  strip_path text not null,
  wallpaper_path text not null,
  message text not null default '' check (char_length(message) <= 120),
  frame_style text not null default 'vintage',
  created_at timestamptz not null default now()
);
alter table public.day13_photobooth_submissions enable row level security;
revoke all on public.day13_photobooth_submissions from anon, authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('day13-private', 'day13-private', false, 8388608, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 8388608, allowed_mime_types = array['image/jpeg'];
