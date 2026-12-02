begin;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sku text not null unique,
  name text not null check (char_length(btrim(name)) between 1 and 160),
  brand text not null check (char_length(btrim(brand)) between 1 and 100),
  size_eu smallint not null check (size_eu between 1 and 60),
  condition_grade text not null
    check (condition_grade in ('Like New', 'Good', 'Fair')),
  defects text not null default '',
  description text not null check (char_length(btrim(description)) between 1 and 2000),
  price_vnd bigint not null check (price_vnd >= 0),
  status text not null default 'available'
    check (status in ('available', 'reserved', 'sold')),
  is_published boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null
    references public.products (id) on delete cascade,
  image_url text not null check (image_url ~ '^https://'),
  sort_order integer not null default 0 check (sort_order >= 0),
  constraint product_images_product_sort_order_key unique (product_id, sort_order)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  public_order_code text not null unique
    check (public_order_code ~ '^DEMO-[A-F0-9]{12}$'),
  customer_name text not null
    check (char_length(btrim(customer_name)) between 1 and 100),
  phone text not null check (char_length(btrim(phone)) between 7 and 30),
  delivery_address text not null
    check (char_length(btrim(delivery_address)) between 1 and 200),
  city_province text not null
    check (char_length(btrim(city_province)) between 1 and 100),
  note text check (note is null or char_length(note) <= 500),
  subtotal_vnd bigint not null check (subtotal_vnd >= 0),
  total_vnd bigint not null check (total_vnd >= 0 and total_vnd = subtotal_vnd),
  payment_method text not null default 'demo' check (payment_method = 'demo'),
  order_status text not null default 'demo_pending'
    check (order_status in ('demo_pending', 'reserved', 'cancelled', 'completed')),
  is_demo boolean not null default true check (is_demo),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null
    references public.orders (id) on delete cascade,
  product_id uuid not null
    references public.products (id) on delete restrict,
  unit_price_vnd bigint not null check (unit_price_vnd >= 0),
  quantity smallint not null default 1 check (quantity = 1),
  constraint order_items_order_product_key unique (order_id, product_id)
);

create table if not exists public.demo_order_rate_limits (
  key_hash bytea primary key check (pg_catalog.octet_length(key_hash) = 32),
  window_started_at timestamptz not null,
  attempt_count integer not null check (attempt_count between 1 and 6)
);

create index if not exists products_public_catalog_idx
  on public.products (created_at, id)
  where is_published and is_demo;

create index if not exists product_images_product_order_idx
  on public.product_images (product_id, sort_order);

create index if not exists order_items_product_id_idx
  on public.order_items (product_id);

create index if not exists demo_order_rate_limits_window_idx
  on public.demo_order_rate_limits (window_started_at);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.demo_order_rate_limits enable row level security;

grant select on public.products, public.product_images to anon, authenticated;
revoke insert, update, delete, truncate, references, trigger
  on public.products, public.product_images
  from anon, authenticated;

create policy "Public can read published products"
  on public.products
  for select
  to anon, authenticated
  using (is_published = true);

create policy "Public can read images of published products"
  on public.product_images
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.products
      where products.id = product_images.product_id
        and products.is_published = true
    )
  );

revoke all on public.orders, public.order_items from anon, authenticated;
revoke all on public.demo_order_rate_limits
  from public, anon, authenticated, service_role;

create function public.consume_demo_order_attempt(p_rate_limit_key text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_attempt_count integer;
begin
  if p_rate_limit_key is null
    or p_rate_limit_key !~ '^[0-9a-f]{64}$'
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid rate-limit key.';
  end if;

  delete from public.demo_order_rate_limits as expired
  where expired.key_hash in (
    select candidates.key_hash
    from public.demo_order_rate_limits as candidates
    where candidates.window_started_at
      < pg_catalog.now() - interval '10 minutes'
    order by candidates.window_started_at
    limit 100
  );

  insert into public.demo_order_rate_limits (
    key_hash,
    window_started_at,
    attempt_count
  )
  values (
    pg_catalog.decode(p_rate_limit_key, 'hex'),
    pg_catalog.now(),
    1
  )
  on conflict (key_hash) do update
  set
    window_started_at = case
      when public.demo_order_rate_limits.window_started_at
        <= pg_catalog.now() - interval '1 minute'
      then pg_catalog.now()
      else public.demo_order_rate_limits.window_started_at
    end,
    attempt_count = case
      when public.demo_order_rate_limits.window_started_at
        <= pg_catalog.now() - interval '1 minute'
      then 1
      when public.demo_order_rate_limits.attempt_count < 6
      then public.demo_order_rate_limits.attempt_count + 1
      else 6
    end
  returning attempt_count into v_attempt_count;

  return v_attempt_count <= 5;
end;
$$;

create function public.create_demo_order(
  p_customer_name text,
  p_phone text,
  p_delivery_address text,
  p_city_province text,
  p_note text,
  p_product_ids uuid[]
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product record;
  v_order_id uuid;
  v_order_code text;
  v_subtotal bigint := 0;
  v_requested_count integer;
  v_unique_count integer;
  v_locked_count integer := 0;
begin
  if p_customer_name is null
    or pg_catalog.char_length(pg_catalog.btrim(p_customer_name)) not between 1 and 100
    or p_phone is null
    or pg_catalog.char_length(pg_catalog.btrim(p_phone)) not between 7 and 30
    or p_phone !~ '^[+0-9(). -]+$'
    or pg_catalog.char_length(pg_catalog.regexp_replace(p_phone, '[^0-9]', '', 'g')) not between 7 and 15
    or p_delivery_address is null
    or pg_catalog.char_length(pg_catalog.btrim(p_delivery_address)) not between 1 and 200
    or p_city_province is null
    or pg_catalog.char_length(pg_catalog.btrim(p_city_province)) not between 1 and 100
    or (p_note is not null and pg_catalog.char_length(p_note) > 500)
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid demo order details.';
  end if;

  if p_product_ids is null
    or pg_catalog.cardinality(p_product_ids) not between 1 and 20
  then
    raise exception using
      errcode = '22023',
      message = 'Select between 1 and 20 demo products.';
  end if;

  select
    pg_catalog.count(*),
    pg_catalog.count(distinct requested.product_id)
  into v_requested_count, v_unique_count
  from pg_catalog.unnest(p_product_ids) as requested(product_id);

  if v_requested_count <> v_unique_count then
    raise exception using
      errcode = '22023',
      message = 'A unique demo product can only be selected once.';
  end if;

  for v_product in
    select products.id, products.price_vnd
    from public.products as products
    where products.id = any (p_product_ids)
      and products.is_published = true
      and products.is_demo = true
      and products.status = 'available'
    order by products.id
    for update
  loop
    v_locked_count := v_locked_count + 1;
    v_subtotal := v_subtotal + v_product.price_vnd;
  end loop;

  if v_locked_count <> v_requested_count then
    raise exception using
      errcode = 'P0001',
      message = 'One or more demo products are unavailable.';
  end if;

  v_order_code :=
    'DEMO-' ||
    pg_catalog.upper(
      pg_catalog.substr(
        pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''),
        1,
        12
      )
    );

  insert into public.orders (
    public_order_code,
    customer_name,
    phone,
    delivery_address,
    city_province,
    note,
    subtotal_vnd,
    total_vnd,
    payment_method,
    order_status,
    is_demo
  )
  values (
    v_order_code,
    pg_catalog.btrim(p_customer_name),
    pg_catalog.btrim(p_phone),
    pg_catalog.btrim(p_delivery_address),
    pg_catalog.btrim(p_city_province),
    nullif(pg_catalog.btrim(p_note), ''),
    v_subtotal,
    v_subtotal,
    'demo',
    'demo_pending',
    true
  )
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, unit_price_vnd, quantity)
  select v_order_id, products.id, products.price_vnd, 1
  from public.products as products
  where products.id = any (p_product_ids);

  update public.products
  set status = 'reserved'
  where id = any (p_product_ids);

  return v_order_code;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.create_demo_order(
  text, text, text, text, text, uuid[]
) from public, anon, authenticated;
revoke all on function public.consume_demo_order_attempt(text)
  from public, anon, authenticated;
grant execute on function public.consume_demo_order_attempt(text)
  to service_role;
grant execute on function public.create_demo_order(
  text, text, text, text, text, uuid[]
) to service_role;

commit;
