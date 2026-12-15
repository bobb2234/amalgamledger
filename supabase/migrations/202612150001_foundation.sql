create extension if not exists pgcrypto with schema extensions;

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  org_type text not null default 'practice' check (org_type in ('practice','dso','consultant')),
  settings jsonb not null default '{}',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table memberships (
  org_id uuid not null references organizations on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('owner','admin','compliance_officer','clinic_manager','viewer')),
  full_name text,
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

create table membership_clinics (
  user_id uuid not null references auth.users on delete cascade,
  clinic_id uuid not null,
  org_id uuid not null,
  primary key (user_id, clinic_id)
);

create table control_authorities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  authority_type text not null check (authority_type in ('potw','state_agency','epa_region','other')),
  state char(2), website text, submission_notes text,
  overlay_key text not null default 'generic',
  requires_report_from_exempt boolean not null default false,
  uses_own_form boolean not null default false,
  form_source_url text,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table clinics (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  external_id text,
  name text not null,
  address_line1 text not null, address_line2 text,
  city text not null, state char(2) not null, zip text not null,
  mailing_address jsonb, phone text, email text,
  control_authority_id uuid references control_authorities,
  authority_confirmed boolean not null default false,
  practice_profile text not null default 'places_or_removes' check (practice_profile in ('places_or_removes','no_amalgam_certified','exempt_specialty','mobile_unit','no_sewer_discharge')),
  wastewater_destination text not null default 'potw' check (wastewater_destination in ('potw','septic','centralized_waste_treatment','other')),
  amalgam_chair_count int check (amalgam_chair_count is null or amalgam_chair_count >= 0),
  opened_on date,
  status text not null default 'active' check (status in ('onboarding','active','closed')),
  created_at timestamptz not null default now(),
  unique (org_id, external_id)
);

alter table membership_clinics add constraint membership_clinics_clinic_fk foreign key (clinic_id) references clinics on delete cascade;

create table ownership_periods (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  owner_entity_names text[] not null,
  operator_names text[] not null default '{}',
  started_on date not null,
  ended_on date,
  transfer_otcr_due date generated always as (started_on + 90) stored,
  created_at timestamptz not null default now()
);

create table service_providers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  name text not null,
  provider_type text not null check (provider_type in ('separator_service','amalgam_recycler','both')),
  phone text, email text, license_or_permit_no text,
  created_at timestamptz not null default now()
);

create table separators (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  make text not null, model text not null, serial_no text,
  certification text not null check (certification in ('ISO_11143','ANSI_ADA_108','equivalent_95pct','non_certified','unknown')),
  certification_doc_id uuid,
  installed_on date not null,
  grandfathered boolean not null default false,
  operated_by text not null default 'third_party' check (operated_by in ('third_party','facility_staff')),
  service_provider_id uuid references service_providers,
  inspection_interval_days int not null default 30,
  canister_replace_interval_days int,
  manual_doc_id uuid,
  public_code text unique default encode(extensions.gen_random_bytes(6),'hex'),
  decommissioned_on date,
  created_at timestamptz not null default now(),
  check (installed_on <= current_date + 1)
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid references clinics on delete cascade,
  kind text not null check (kind in ('separator_cert','operating_manual','manifest','otcr_proof_of_filing','signed_otcr','training_record','photo','binder','other')),
  storage_bucket text not null, storage_path text not null,
  original_filename text, mime text not null, bytes bigint not null,
  sha256 text not null, doc_date date,
  retain_until date,
  device_captured_at timestamptz,
  uploaded_at timestamptz not null default now(),
  uploaded_by uuid references auth.users,
  voided_at timestamptz, void_reason text
);

alter table separators add constraint separators_cert_doc_fk foreign key (certification_doc_id) references documents;
alter table separators add constraint separators_manual_doc_fk foreign key (manual_doc_id) references documents;

create table maintenance_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  separator_id uuid references separators,
  kind text not null check (kind in ('inspection','canister_replacement','repair','replacement','trap_cleaning','line_cleaner_check','other')),
  performed_on date not null,
  performed_by_name text not null,
  performed_by_provider_id uuid references service_providers,
  result text check (result in ('ok','issue_found','repaired')), notes text,
  cleaner_category text, cleaner_ph numeric,
  photo_doc_ids uuid[] not null default '{}',
  amends_id uuid references maintenance_events,
  recorded_by uuid references auth.users,
  recorded_at timestamptz not null default now(),
  check (performed_on <= current_date + 1)
);

create table manifests (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  provider_id uuid references service_providers,
  pickup_on date not null,
  receiving_facility_name text not null,
  receiving_facility_permit text,
  quantity_note text,
  document_id uuid not null references documents,
  amends_id uuid references manifests,
  recorded_by uuid references auth.users,
  recorded_at timestamptz not null default now(),
  check (pickup_on <= current_date + 1)
);

create table staff_members (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  full_name text not null, job_title text, email text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table attestation_requests (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  staff_member_id uuid not null references staff_members on delete cascade,
  period_year int not null,
  token_sha256 text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_by uuid references auth.users,
  created_at timestamptz not null default now()
);

create table attestations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  staff_member_id uuid not null references staff_members,
  request_id uuid not null references attestation_requests,
  period_year int not null,
  checklist_version text not null,
  answers jsonb not null,
  typed_name text not null,
  signature_doc_id uuid references documents,
  signed_at timestamptz not null default now(),
  user_agent_hash text, ip_hash text
);

create table otcr_reports (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  kind text not null check (kind in ('initial','ownership_transfer','amended')),
  status text not null default 'draft' check (status in ('draft','generated','filed')),
  data jsonb not null default '{}',
  filed_on date, filed_method text, filed_proof_doc_id uuid references documents,
  created_by uuid references auth.users,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table otcr_versions (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references otcr_reports,
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  version_no int not null,
  ruleset_version text not null, overlay_key text not null,
  rules_unverified boolean not null,
  input_snapshot jsonb not null, issues_snapshot jsonb not null,
  document_id uuid not null references documents,
  pdf_sha256 text not null,
  generated_by uuid not null references auth.users,
  generated_at timestamptz not null default now(),
  unique (report_id, version_no)
);

create table binder_versions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  range_start date not null, range_end date not null,
  mode text not null check (mode in ('summary','full')),
  ruleset_version text not null, status_snapshot jsonb not null,
  audit_chain_head text not null,
  document_id uuid not null references documents,
  pdf_sha256 text not null,
  generated_by uuid references auth.users,
  generated_at timestamptz not null default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  dedupe_key text not null,
  kind text not null,
  title text not null, detail text,
  severity text not null check (severity in ('red','yellow','info')),
  due_on date, rule_id text,
  state text not null default 'open' check (state in ('open','done','dismissed')),
  resolved_at timestamptz, resolved_by uuid,
  created_at timestamptz not null default now(),
  unique (org_id, clinic_id, dedupe_key)
);

create table clinic_status_cache (
  clinic_id uuid primary key references clinics on delete cascade,
  org_id uuid not null references organizations on delete cascade,
  status text not null check (status in ('green','yellow','red','not_applicable')),
  reasons jsonb not null default '[]',
  computed_at timestamptz not null default now()
);

create table clinic_status_history (
  id bigint generated always as identity primary key,
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid not null references clinics on delete cascade,
  day date not null, status text not null,
  unique (clinic_id, day)
);

create table audit_events (
  id bigint generated always as identity primary key,
  org_id uuid not null references organizations on delete cascade,
  clinic_id uuid references clinics on delete cascade,
  actor uuid references auth.users,
  event text not null, meta jsonb not null default '{}',
  at timestamptz not null default clock_timestamp(),
  prev_hash text, hash text
);

create table waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  org_size text, state char(2), ref text,
  created_at timestamptz not null default now()
);

create or replace function audit_chain() returns trigger language plpgsql security definer as $$
declare p text;
begin
  perform pg_advisory_xact_lock(hashtext(new.org_id::text));
  select hash into p from audit_events where org_id = new.org_id order by id desc limit 1;
  new.prev_hash := p;
  new.at := clock_timestamp();
  new.hash := encode(extensions.digest(coalesce(p,'') || new.org_id::text || coalesce(new.clinic_id::text,'') || coalesce(new.actor::text,'') || new.event || new.meta::text || new.at::text, 'sha256'), 'hex');
  return new;
end $$;
create trigger audit_chain_bi before insert on audit_events for each row execute function audit_chain();

create or replace function forbid_mutation() returns trigger language plpgsql as $$
begin raise exception '% is append-only', tg_table_name; end $$;
create trigger maintenance_append_only before update or delete on maintenance_events for each row execute function forbid_mutation();
create trigger manifests_append_only before update or delete on manifests for each row execute function forbid_mutation();
create trigger attestations_append_only before update or delete on attestations for each row execute function forbid_mutation();
create trigger otcr_versions_append_only before update or delete on otcr_versions for each row execute function forbid_mutation();
create trigger binder_versions_append_only before update or delete on binder_versions for each row execute function forbid_mutation();
create trigger audit_append_only before update or delete on audit_events for each row execute function forbid_mutation();

create or replace function documents_guard() returns trigger language plpgsql as $$
begin
  if tg_op = 'DELETE' then raise exception 'documents cannot be deleted; void instead'; end if;
  if (to_jsonb(new) - 'voided_at' - 'void_reason') <> (to_jsonb(old) - 'voided_at' - 'void_reason') then raise exception 'documents are immutable except voiding'; end if;
  return new;
end $$;
create trigger documents_guard_trigger before update or delete on documents for each row execute function documents_guard();

create view maintenance_events_current as
select e.* from maintenance_events e
where not exists (select 1 from maintenance_events newer where newer.amends_id = e.id);
create view manifests_current as
select m.* from manifests m
where not exists (select 1 from manifests newer where newer.amends_id = m.id);

create or replace function auth_org_ids() returns setof uuid language sql stable security definer set search_path = public as $$
  select org_id from memberships where user_id = auth.uid();
$$;

create or replace function can_access_clinic(p_clinic_id uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from clinics c
    join memberships m on m.org_id = c.org_id
    where c.id = p_clinic_id and m.user_id = auth.uid()
      and (not exists (select 1 from membership_clinics mc where mc.user_id = auth.uid())
           or exists (select 1 from membership_clinics mc where mc.user_id = auth.uid() and mc.clinic_id = p_clinic_id))
  );
$$;

alter table organizations enable row level security;
alter table memberships enable row level security;
alter table membership_clinics enable row level security;
alter table control_authorities enable row level security;
alter table clinics enable row level security;
alter table ownership_periods enable row level security;
alter table service_providers enable row level security;
alter table separators enable row level security;
alter table documents enable row level security;
alter table maintenance_events enable row level security;
alter table manifests enable row level security;
alter table staff_members enable row level security;
alter table attestation_requests enable row level security;
alter table attestations enable row level security;
alter table otcr_reports enable row level security;
alter table otcr_versions enable row level security;
alter table binder_versions enable row level security;
alter table tasks enable row level security;
alter table clinic_status_cache enable row level security;
alter table clinic_status_history enable row level security;
alter table audit_events enable row level security;
alter table waitlist enable row level security;

create policy organizations_select on organizations for select using (id in (select auth_org_ids()));
create policy organizations_insert on organizations for insert with check (auth.uid() is not null);
create policy memberships_select on memberships for select using (org_id in (select auth_org_ids()));
create policy memberships_insert on memberships for insert with check (org_id in (select auth_org_ids()));
create policy membership_clinics_all on membership_clinics for all using (org_id in (select auth_org_ids())) with check (org_id in (select auth_org_ids()));
create policy control_authorities_select on control_authorities for select to authenticated using (true);

create policy clinics_all on clinics for all using (can_access_clinic(id)) with check (can_access_clinic(id));
create policy ownership_periods_all on ownership_periods for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy service_providers_all on service_providers for all using (org_id in (select auth_org_ids())) with check (org_id in (select auth_org_ids()));
create policy separators_all on separators for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy documents_all on documents for all using (org_id in (select auth_org_ids()) and (clinic_id is null or can_access_clinic(clinic_id))) with check (org_id in (select auth_org_ids()));
create policy maintenance_all on maintenance_events for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy manifests_all on manifests for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy staff_all on staff_members for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy attestation_requests_all on attestation_requests for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy attestations_all on attestations for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy otcr_reports_all on otcr_reports for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy otcr_versions_all on otcr_versions for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy binder_versions_all on binder_versions for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy tasks_all on tasks for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy status_cache_all on clinic_status_cache for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy status_history_all on clinic_status_history for all using (can_access_clinic(clinic_id)) with check (can_access_clinic(clinic_id));
create policy audit_all on audit_events for all using (org_id in (select auth_org_ids())) with check (org_id in (select auth_org_ids()));
create policy waitlist_insert on waitlist for insert to anon with check (char_length(email) between 3 and 254);

insert into storage.buckets (id, name, public) values ('documents', 'documents', false), ('photos', 'photos', false), ('binders', 'binders', false), ('signatures', 'signatures', false)
on conflict (id) do nothing;
