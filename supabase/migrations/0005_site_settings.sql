-- Studio settings (profile, quote routing). One admin-only row; nothing here is public.
create table public.site_settings (
  id text primary key check (id = 'main'),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
create policy "settings admin all" on public.site_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update, delete on public.site_settings to authenticated;
