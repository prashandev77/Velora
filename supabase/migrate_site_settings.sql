-- Only public-facing website copy belongs here.
create table public.site_settings (
 id integer primary key check (id = 1),
 content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object' and octet_length(content::text) <= 80000),
 revision integer not null default 0
);
alter table public.site_settings enable row level security;
revoke all on public.site_settings from public, anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant update (content, revision) on public.site_settings to authenticated;
create policy "Read public site content" on public.site_settings for select to anon, authenticated using (true);
create policy "Admins edit site content" on public.site_settings for update to authenticated
 using ((select auth.jwt())->'app_metadata'->>'role' = 'admin')
 with check ((select auth.jwt())->'app_metadata'->>'role' = 'admin');
insert into public.site_settings (id) values (1);
