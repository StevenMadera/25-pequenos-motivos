-- Día 8: fotografía privada, administrada exclusivamente por Edge Functions.
create table if not exists public.day8_photo (
  id boolean primary key default true check (id = true),
  object_path text not null,
  caption text not null default '' check (char_length(caption) <= 24),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.day8_photo enable row level security;
revoke all on public.day8_photo from public, anon, authenticated;
grant all on public.day8_photo to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('day8-private', 'day8-private', false, 8388608, array['image/jpeg'])
on conflict (id) do update set
  public = false,
  file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg'];

drop policy if exists "day8_admin_read_private_photo" on storage.objects;
create policy "day8_admin_read_private_photo"
on storage.objects for select to authenticated
using (
  bucket_id = 'day8-private'
  and exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  )
);


-- El Día 8 se publica en su fecha de calendario.
update public.advent_days
set unlock_date = '2026-12-08',
    is_published = true,
    content = jsonb_build_object(
      'title', 'Un recuerdo para guardar',
      'message', 'Hay momentos que merecen quedarse.',
      'detail', 'Escoge una fotografía de los dos y guárdala en este pequeño sobre.',
      'closing', 'El 25 sabrás para qué era.'
    )
where id = 8;
