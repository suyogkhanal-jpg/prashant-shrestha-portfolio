-- Portfolio schema for Supabase. Safe to re-run for this schema: policies and
-- triggers are replaced, seed rows are insert-only, and buckets are upserted.

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  professional_title text not null,
  address text not null default '',
  email text not null default '',
  phone text not null default '',
  about text not null default '',
  profile_image_path text,
  cv_path text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  position text not null,
  organization text not null,
  duration text not null,
  responsibilities text[] not null default '{}',
  achievements text[] not null default '{}',
  is_current boolean not null default false,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  category text not null,
  description text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text not null default '',
  technologies text[] not null default '{}',
  image_path text,
  live_url text,
  github_url text,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_live_url_http check (
    live_url is null or live_url ~* '^https?://'
  ),
  constraint projects_github_url_http check (
    github_url is null or github_url ~* '^https?://'
  )
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  institution text not null,
  qualification text not null,
  field_of_study text,
  start_date date,
  end_date date,
  description text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint education_date_order check (
    start_date is null or end_date is null or end_date >= start_date
  )
);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  issuer text,
  kind text not null check (kind in ('certification', 'training', 'achievement')),
  description text,
  issued_on date,
  credential_url text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint certifications_credential_url_http check (
    credential_url is null or credential_url ~* '^https?://'
  )
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  email text not null check (
    char_length(btrim(email)) between 3 and 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ),
  phone text check (phone is null or char_length(phone) <= 40),
  subject text check (subject is null or char_length(subject) <= 200),
  message text not null check (char_length(btrim(message)) between 10 and 5000),
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  setting_key text primary key,
  setting_value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists profiles_public_idx
  on public.profiles (id) where is_published;
create index if not exists experience_public_order_idx
  on public.experience (profile_id, sort_order) where is_published;
create index if not exists skills_public_order_idx
  on public.skills (profile_id, category, sort_order) where is_published;
create index if not exists projects_public_order_idx
  on public.projects (profile_id, is_featured desc, sort_order) where is_published;
create index if not exists education_public_order_idx
  on public.education (profile_id, sort_order) where is_published;
create index if not exists certifications_public_order_idx
  on public.certifications (profile_id, kind, sort_order) where is_published;
create index if not exists messages_status_created_idx
  on public.messages (status, created_at desc);
create index if not exists settings_public_idx
  on public.settings (setting_key) where is_public;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles',
    'experience',
    'skills',
    'projects',
    'education',
    'certifications',
    'messages',
    'settings'
  ]
  loop
    execute format(
      'drop trigger if exists touch_updated_at on public.%I',
      table_name
    );
    execute format(
      'create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()',
      table_name
    );
  end loop;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;
alter table public.experience enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.education enable row level security;
alter table public.certifications enable row level security;
alter table public.messages enable row level security;
alter table public.settings enable row level security;

revoke all on public.profiles, public.admin_users, public.experience,
  public.skills, public.projects, public.education, public.certifications,
  public.messages, public.settings from public, anon, authenticated;

grant select on public.profiles, public.experience, public.skills,
  public.projects, public.education, public.certifications, public.settings
  to anon, authenticated;
grant insert, update, delete on public.profiles, public.experience,
  public.skills, public.projects, public.education, public.certifications,
  public.settings to authenticated;
grant insert (name, email, phone, subject, message)
  on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;

drop policy if exists profiles_public_read on public.profiles;
create policy profiles_public_read on public.profiles
  for select to anon, authenticated using (is_published);
drop policy if exists profiles_admin_manage on public.profiles;
create policy profiles_admin_manage on public.profiles
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists experience_public_read on public.experience;
create policy experience_public_read on public.experience
  for select to anon, authenticated using (is_published);
drop policy if exists experience_admin_manage on public.experience;
create policy experience_admin_manage on public.experience
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists skills_public_read on public.skills;
create policy skills_public_read on public.skills
  for select to anon, authenticated using (is_published);
drop policy if exists skills_admin_manage on public.skills;
create policy skills_admin_manage on public.skills
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists projects_public_read on public.projects;
create policy projects_public_read on public.projects
  for select to anon, authenticated using (is_published);
drop policy if exists projects_admin_manage on public.projects;
create policy projects_admin_manage on public.projects
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists education_public_read on public.education;
create policy education_public_read on public.education
  for select to anon, authenticated using (is_published);
drop policy if exists education_admin_manage on public.education;
create policy education_admin_manage on public.education
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists certifications_public_read on public.certifications;
create policy certifications_public_read on public.certifications
  for select to anon, authenticated using (is_published);
drop policy if exists certifications_admin_manage on public.certifications;
create policy certifications_admin_manage on public.certifications
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists messages_public_submit on public.messages;
create policy messages_public_submit on public.messages
  for insert to anon, authenticated with check (status = 'new');
drop policy if exists messages_admin_manage on public.messages;
create policy messages_admin_manage on public.messages
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists settings_public_read on public.settings;
create policy settings_public_read on public.settings
  for select to anon, authenticated using (is_public);
drop policy if exists settings_admin_manage on public.settings;
create policy settings_admin_manage on public.settings
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.profiles (
  id,
  full_name,
  professional_title,
  address,
  email,
  phone,
  about,
  is_published
) values (
  '00000000-0000-4000-8000-000000000001',
  'Prashant Shrestha',
  'Computer Instructor',
  'Thankot, Chandragiri-4, Kathmandu, Nepal',
  'prastha854@gmail.com',
  '9818851463',
  'I am a dedicated and enthusiastic Computer Teacher with a background in Computer Science. I am passionate about teaching technology, developing students'' digital skills, and creating an engaging learning environment. I believe in practical, student-centered learning that encourages curiosity, creativity, and problem-solving.',
  true
) on conflict (id) do nothing;

insert into public.experience (
  id,
  profile_id,
  position,
  organization,
  duration,
  is_current,
  is_published
) values (
  '00000000-0000-4000-8000-000000000002',
  '00000000-0000-4000-8000-000000000001',
  'Computer Instructor',
  'Janapath Secondary School',
  '2 Years',
  true,
  true
) on conflict (id) do nothing;

-- Private buckets keep drafts and unreferenced uploads behind Storage RLS.
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
) values
  (
    'portfolio-assets',
    'portfolio-assets',
    false,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'portfolio-cv',
    'portfolio-cv',
    false,
    10485760,
    array['application/pdf']
  )
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists portfolio_assets_published_read on storage.objects;
create policy portfolio_assets_published_read on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'portfolio-assets'
    and (
      exists (
        select 1
        from public.profiles
        where is_published and profile_image_path = storage.objects.name
      )
      or exists (
        select 1
        from public.projects
        where is_published and image_path = storage.objects.name
      )
      or public.is_admin()
    )
  );
drop policy if exists portfolio_assets_admin_insert on storage.objects;
create policy portfolio_assets_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio-assets' and public.is_admin());
drop policy if exists portfolio_assets_admin_update on storage.objects;
create policy portfolio_assets_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio-assets' and public.is_admin())
  with check (bucket_id = 'portfolio-assets' and public.is_admin());
drop policy if exists portfolio_assets_admin_delete on storage.objects;
create policy portfolio_assets_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio-assets' and public.is_admin());

drop policy if exists portfolio_cv_published_read on storage.objects;
create policy portfolio_cv_published_read on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'portfolio-cv'
    and (
      exists (
        select 1
        from public.profiles
        where is_published and cv_path = storage.objects.name
      )
      or public.is_admin()
    )
  );
drop policy if exists portfolio_cv_admin_insert on storage.objects;
create policy portfolio_cv_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio-cv' and public.is_admin());
drop policy if exists portfolio_cv_admin_update on storage.objects;
create policy portfolio_cv_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio-cv' and public.is_admin())
  with check (bucket_id = 'portfolio-cv' and public.is_admin());
drop policy if exists portfolio_cv_admin_delete on storage.objects;
create policy portfolio_cv_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio-cv' and public.is_admin());
