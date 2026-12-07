-- BMST production catalog backend
-- Run this in the Supabase SQL editor, then create an owner user in Authentication.

create extension if not exists "pgcrypto";

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "Admins can read their own admin record" on public.admin_users;
create policy "Admins can read their own admin record"
on public.admin_users for select
to authenticated
using (user_id = auth.uid());

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category_key text not null check (
    category_key in (
      'stockage',
      'agriculture',
      'manutention',
      'conditionnement',
      'agroalimentaire',
      'collectivites'
    )
  ),
  description_fr text not null,
  description_en text,
  description_ar text,
  image_url text not null,
  highlights jsonb not null default '[]'::jsonb,
  colors text[] not null default array['#0B3D91'],
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Public quote submissions; only catalog owners can read them.
create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  company text check (company is null or char_length(company) <= 200),
  phone text not null check (char_length(phone) between 3 and 40),
  email text not null check (char_length(email) between 3 and 254),
  product text check (product is null or char_length(product) <= 200),
  message text not null check (char_length(message) between 1 and 5000),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

-- Limit repeated requests per normalized email. The transaction lock prevents
-- concurrent requests from racing past the per-hour limit.
create or replace function public.enforce_quote_request_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  normalized_email text := lower(btrim(new.email));
  recent_requests integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(normalized_email, 0));
  select count(*) into recent_requests
  from public.quote_requests
  where lower(btrim(email)) = normalized_email
    and created_at > now() - interval '1 hour';

  if recent_requests >= 3 then
    raise exception 'quote_request_rate_limited' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists quote_requests_rate_limit on public.quote_requests;
create trigger quote_requests_rate_limit
before insert on public.quote_requests
for each row execute function public.enforce_quote_request_rate_limit();

revoke all on function public.enforce_quote_request_rate_limit() from public, anon, authenticated;

alter table public.quote_requests enable row level security;
drop policy if exists "Public can submit quote requests" on public.quote_requests;
create policy "Public can submit quote requests"
on public.quote_requests for insert
to anon, authenticated
with check (true);

drop policy if exists "Owners can read quote requests" on public.quote_requests;
create policy "Owners can read quote requests"
on public.quote_requests for select
to authenticated
using (exists (
  select 1 from public.admin_users
  where admin_users.user_id = auth.uid()
));

grant insert on public.quote_requests to anon, authenticated;
grant select on public.quote_requests to authenticated;
revoke all on public.quote_requests from anon, authenticated;
grant insert on public.quote_requests to anon, authenticated;
grant select on public.quote_requests to authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

alter table public.products enable row level security;
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

drop policy if exists "Public can read visible products" on public.products;
create policy "Public can read visible products"
on public.products for select
using (
  visible = true
  or exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

drop policy if exists "Authenticated owners can insert products" on public.products;
create policy "Authenticated owners can insert products"
on public.products for insert
to authenticated
with check (
  exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

drop policy if exists "Authenticated owners can update products" on public.products;
create policy "Authenticated owners can update products"
on public.products for update
to authenticated
using (
  exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

drop policy if exists "Authenticated owners can delete products" on public.products;
create policy "Authenticated owners can delete products"
on public.products for delete
to authenticated
using (
  exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- The bucket is public, so URL downloads already work without an object SELECT
-- policy. Avoid granting anonymous users object listing.
drop policy if exists "Public can view product images" on storage.objects;

drop policy if exists "Authenticated owners can upload product images" on storage.objects;
create policy "Authenticated owners can upload product images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

drop policy if exists "Authenticated owners can update product images" on storage.objects;
create policy "Authenticated owners can update product images"
on storage.objects for update
to authenticated
using (
  bucket_id = 'product-images'
  and exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  bucket_id = 'product-images'
  and exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);

drop policy if exists "Authenticated owners can delete product images" on storage.objects;
create policy "Authenticated owners can delete product images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'product-images'
  and exists (
    select 1 from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);
