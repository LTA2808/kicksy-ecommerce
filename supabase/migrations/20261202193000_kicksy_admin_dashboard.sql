begin;

grant usage on schema public to anon, authenticated;

create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default pg_catalog.now()
);

alter table public.admin_users enable row level security;

revoke all on public.admin_users
  from public, anon, authenticated, service_role;
grant select on public.admin_users to authenticated;

create policy "Users can read their own admin assignment"
  on public.admin_users
  for select
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.products, public.product_images,
  public.orders, public.order_items
  from public, anon, authenticated, service_role;
grant select on public.products, public.product_images
  to anon, authenticated;
grant select on public.products, public.product_images,
  public.orders, public.order_items
  to authenticated;

create policy "Admins can read all products"
  on public.products
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_users
      where admin_users.user_id = (select auth.uid())
    )
  );

create policy "Admins can read all product images"
  on public.product_images
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_users
      where admin_users.user_id = (select auth.uid())
    )
  );

create policy "Admins can read orders"
  on public.orders
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_users
      where admin_users.user_id = (select auth.uid())
    )
  );

create policy "Admins can read order items"
  on public.order_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_users
      where admin_users.user_id = (select auth.uid())
    )
  );

create function public.admin_save_product(
  p_product_id uuid,
  p_slug text,
  p_sku text,
  p_name text,
  p_brand text,
  p_size_eu smallint,
  p_condition_grade text,
  p_defects text,
  p_description text,
  p_price_vnd bigint,
  p_is_published boolean,
  p_image_urls text[]
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product_id uuid;
begin
  if auth.uid() is null
    or not exists (
      select 1
      from public.admin_users
      where admin_users.user_id = (select auth.uid())
    )
  then
    raise exception using errcode = '42501', message = 'Admin access required.';
  end if;

  if p_slug is null
    or pg_catalog.btrim(p_slug) !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    or p_sku is null
    or pg_catalog.char_length(pg_catalog.btrim(p_sku)) not between 1 and 80
    or p_name is null
    or pg_catalog.char_length(pg_catalog.btrim(p_name)) not between 1 and 160
    or p_brand is null
    or pg_catalog.char_length(pg_catalog.btrim(p_brand)) not between 1 and 100
    or p_size_eu is null
    or p_size_eu not between 1 and 60
    or p_condition_grade is null
    or p_condition_grade not in ('Like New', 'Good', 'Fair')
    or p_defects is null
    or pg_catalog.char_length(p_defects) > 2000
    or p_description is null
    or pg_catalog.char_length(pg_catalog.btrim(p_description)) not between 1 and 2000
    or p_price_vnd is null
    or p_price_vnd < 0
    or p_is_published is null
    or p_image_urls is null
    or pg_catalog.cardinality(p_image_urls) not between 1 and 10
    or exists (
      select 1
      from pg_catalog.unnest(p_image_urls) as images(image_url)
      where images.image_url is null
        or pg_catalog.char_length(pg_catalog.btrim(images.image_url)) > 2048
        or pg_catalog.btrim(images.image_url) !~ '^https://'
    )
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid product details.';
  end if;

  if p_product_id is null then
    insert into public.products (
      slug,
      sku,
      name,
      brand,
      size_eu,
      condition_grade,
      defects,
      description,
      price_vnd,
      status,
      is_published,
      is_demo
    )
    values (
      pg_catalog.btrim(p_slug),
      pg_catalog.btrim(p_sku),
      pg_catalog.btrim(p_name),
      pg_catalog.btrim(p_brand),
      p_size_eu,
      p_condition_grade,
      pg_catalog.btrim(p_defects),
      pg_catalog.btrim(p_description),
      p_price_vnd,
      'available',
      p_is_published,
      true
    )
    returning id into v_product_id;
  else
    update public.products
    set
      slug = pg_catalog.btrim(p_slug),
      sku = pg_catalog.btrim(p_sku),
      name = pg_catalog.btrim(p_name),
      brand = pg_catalog.btrim(p_brand),
      size_eu = p_size_eu,
      condition_grade = p_condition_grade,
      defects = pg_catalog.btrim(p_defects),
      description = pg_catalog.btrim(p_description),
      price_vnd = p_price_vnd,
      is_published = p_is_published,
      is_demo = true
    where id = p_product_id
      and is_demo = true
    returning id into v_product_id;

    if v_product_id is null then
      raise exception using
        errcode = 'P0002',
        message = 'Demo product not found.';
    end if;
  end if;

  delete from public.product_images
  where product_id = v_product_id;

  insert into public.product_images (product_id, image_url, sort_order)
  select
    v_product_id,
    pg_catalog.btrim(images.image_url),
    (images.ordinality - 1)::integer
  from pg_catalog.unnest(p_image_urls) with ordinality
    as images(image_url, ordinality);

  return v_product_id;
end;
$$;

create function public.admin_set_product_status(
  p_product_id uuid,
  p_status text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  if auth.uid() is null
    or not exists (
      select 1
      from public.admin_users
      where admin_users.user_id = (select auth.uid())
    )
  then
    raise exception using errcode = '42501', message = 'Admin access required.';
  end if;

  if p_status is null or p_status not in ('available', 'sold') then
    raise exception using
      errcode = '22023',
      message = 'Reserved status is controlled by demo orders.';
  end if;

  update public.products
  set status = p_status
  where id = p_product_id
    and is_demo = true
    and status <> 'reserved'
    and not exists (
      select 1
      from public.order_items
      join public.orders on orders.id = order_items.order_id
      where order_items.product_id = products.id
        and orders.order_status in ('demo_pending', 'reserved')
    )
  returning status into v_status;

  if v_status is null then
    raise exception using
      errcode = 'P0001',
      message = 'Product status is controlled by an active demo order or the product is unavailable.';
  end if;

  return v_status;
end;
$$;

create function public.admin_transition_order_status(
  p_order_id uuid,
  p_order_status text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_current_status text;
  v_product record;
  v_item_count integer;
  v_locked_count integer := 0;
begin
  if auth.uid() is null
    or not exists (
      select 1
      from public.admin_users
      where admin_users.user_id = (select auth.uid())
    )
  then
    raise exception using errcode = '42501', message = 'Admin access required.';
  end if;

  if p_order_status is null
    or p_order_status not in ('reserved', 'cancelled', 'completed')
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid demo order status.';
  end if;

  select orders.order_status
  into v_current_status
  from public.orders
  where orders.id = p_order_id
    and orders.is_demo = true
  for update;

  if v_current_status is null then
    raise exception using
      errcode = 'P0002',
      message = 'Demo order not found.';
  end if;

  select pg_catalog.count(*)
  into v_item_count
  from public.order_items
  where order_id = p_order_id;

  if v_item_count = 0 then
    raise exception using
      errcode = '23514',
      message = 'Demo order has no items.';
  end if;

  for v_product in
    select products.id, products.status
    from public.products
    join public.order_items on order_items.product_id = products.id
    where order_items.order_id = p_order_id
    order by products.id
    for update of products
  loop
    v_locked_count := v_locked_count + 1;
    if v_product.status <> 'reserved' then
      raise exception using
        errcode = 'P0001',
        message = 'Order stock state is inconsistent; no changes were made.';
    end if;
  end loop;

  if v_locked_count <> v_item_count then
    raise exception using
      errcode = 'P0001',
      message = 'Order stock state is inconsistent; no changes were made.';
  end if;

  if v_current_status = 'demo_pending' and p_order_status = 'reserved' then
    update public.orders
    set order_status = 'reserved'
    where id = p_order_id;
  elsif v_current_status in ('demo_pending', 'reserved')
    and p_order_status = 'cancelled'
  then
    update public.products
    set status = 'available'
    where id in (
      select order_items.product_id
      from public.order_items
      where order_items.order_id = p_order_id
    )
      and status = 'reserved';

    update public.orders
    set order_status = 'cancelled'
    where id = p_order_id;
  elsif v_current_status = 'reserved' and p_order_status = 'completed' then
    update public.products
    set status = 'sold'
    where id in (
      select order_items.product_id
      from public.order_items
      where order_items.order_id = p_order_id
    )
      and status = 'reserved';

    update public.orders
    set order_status = 'completed'
    where id = p_order_id;
  else
    raise exception using
      errcode = '22023',
      message = 'This demo order status transition is not allowed.';
  end if;

  return p_order_status;
end;
$$;

revoke all on function public.admin_save_product(
  uuid, text, text, text, text, smallint, text, text, text, bigint, boolean, text[]
) from public, anon;
revoke all on function public.admin_set_product_status(uuid, text)
  from public, anon;
revoke all on function public.admin_transition_order_status(uuid, text)
  from public, anon;

grant execute on function public.admin_save_product(
  uuid, text, text, text, text, smallint, text, text, text, bigint, boolean, text[]
) to authenticated;
grant execute on function public.admin_set_product_status(uuid, text)
  to authenticated;
grant execute on function public.admin_transition_order_status(uuid, text)
  to authenticated;

commit;
