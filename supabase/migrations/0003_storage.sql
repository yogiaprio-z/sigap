-- 0003_storage.sql
-- Private bucket for photos. Object path convention: <user_id>/<yyyy>/<mm>/<uuid>.<ext>
-- The first path segment MUST be the uploader's auth.uid(); policies rely on it.
-- There is no UPDATE policy on purpose: objects are never overwritten. Redacting a photo uploads a NEW object,
-- points the attachments row at it, then deletes the old object (docs/06 F3).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('attachments', 'attachments', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy attachments_objects_owner_select on storage.objects for select to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy attachments_objects_owner_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy attachments_objects_owner_delete on storage.objects for delete to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- programmer may read only files that belong to an issue attachment.
create policy attachments_objects_programmer_select on storage.objects for select to authenticated
  using (
    bucket_id = 'attachments'
    and (select public.current_user_role()) = 'programmer'
    and exists (
      select 1 from public.attachments a
      where a.storage_path = name and a.issue_id is not null
    )
  );
