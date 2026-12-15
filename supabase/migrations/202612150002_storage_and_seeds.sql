insert into control_authorities (name, authority_type, state, overlay_key, verified)
values
  ('California municipal pretreatment authority', 'potw', 'CA', 'ca', false),
  ('New York state or delegated authority', 'state_agency', 'NY', 'ny', false),
  ('Washington State Ecology / delegated authority', 'state_agency', 'WA', 'wa', false)
on conflict do nothing;

create policy "Private bucket org prefix read" on storage.objects for select to authenticated using (
  bucket_id in ('documents','photos','binders','signatures')
  and (storage.foldername(name))[1] in (select auth_org_ids()::text)
);
create policy "Private bucket org prefix insert" on storage.objects for insert to authenticated with check (
  bucket_id in ('documents','photos','binders','signatures')
  and (storage.foldername(name))[1] in (select auth_org_ids()::text)
);
create policy "Private bucket org prefix update" on storage.objects for update to authenticated using (
  bucket_id in ('documents','photos','binders','signatures')
  and (storage.foldername(name))[1] in (select auth_org_ids()::text)
);
