create or replace function create_workspace(p_name text, p_org_type text default 'practice')
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if char_length(trim(p_name)) < 2 then raise exception 'Workspace name is required'; end if;
  if p_org_type not in ('practice','dso','consultant') then raise exception 'Invalid workspace type'; end if;

  insert into organizations (name, org_type)
  values (trim(p_name), p_org_type)
  returning id into v_org_id;

  insert into memberships (org_id, user_id, role)
  values (v_org_id, auth.uid(), 'owner');

  return v_org_id;
end;
$$;

revoke all on function create_workspace(text, text) from public;
grant execute on function create_workspace(text, text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('documents', 'documents', false, 10485760, array['application/pdf','image/jpeg','image/png','image/webp']),
  ('photos', 'photos', false, 5242880, array['image/jpeg','image/png','image/webp']),
  ('binders', 'binders', false, 10485760, array['application/pdf']),
  ('signatures', 'signatures', false, 5242880, array['image/png','image/jpeg','application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
