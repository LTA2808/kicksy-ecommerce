-- PROPOSED MIGRATION (DO NOT APPLY WITHOUT PROJECT OWNER APPROVAL)
-- Creates a dedicated public-read / admin-write Supabase Storage bucket
-- for KICKSY product photos without modifying Auth or existing product/order RLS.

begin;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'kicksy-product-images',
  'kicksy-product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  -- public = true on storage.buckets serves public object URLs under
  -- /storage/v1/object/public/kicksy-product-images/... directly.
  -- Keeping SELECT RLS restricted to authenticated admins prevents anonymous
  -- bucket enumeration via storage.list().
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Admins can read kicksy product images'
  ) then
    create policy "Admins can read kicksy product images"
      on storage.objects
      for select
      to authenticated
      using (
        bucket_id = 'kicksy-product-images'
        and exists (
          select 1
          from public.admin_users
          where admin_users.user_id = (select auth.uid())
        )
      );
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Admins can upload kicksy product images'
  ) then
    create policy "Admins can upload kicksy product images"
      on storage.objects
      for insert
      to authenticated
      with check (
        bucket_id = 'kicksy-product-images'
        and name ~ '^products/[0-9]{4}-[0-9]{2}/[0-9a-f-]+\.(jpg|png|webp)$'
        and exists (
          select 1
          from public.admin_users
          where admin_users.user_id = (select auth.uid())
        )
      );
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Admins can update kicksy product images'
  ) then
    create policy "Admins can update kicksy product images"
      on storage.objects
      for update
      to authenticated
      using (
        bucket_id = 'kicksy-product-images'
        and exists (
          select 1
          from public.admin_users
          where admin_users.user_id = (select auth.uid())
        )
      )
      with check (
        bucket_id = 'kicksy-product-images'
        and name ~ '^products/[0-9]{4}-[0-9]{2}/[0-9a-f-]+\.(jpg|png|webp)$'
        and exists (
          select 1
          from public.admin_users
          where admin_users.user_id = (select auth.uid())
        )
      );
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Admins can delete kicksy product images'
  ) then
    create policy "Admins can delete kicksy product images"
      on storage.objects
      for delete
      to authenticated
      using (
        bucket_id = 'kicksy-product-images'
        and exists (
          select 1
          from public.admin_users
          where admin_users.user_id = (select auth.uid())
        )
      );
  end if;
end
$$;

commit;
