create extension if not exists pgcrypto;

create or replace function public.parse_sticker_serial(value text)
returns bigint
language sql
immutable
as $$
  select case
    when value ~ '^VQR-[0-9]+$' then substring(value from 5)::bigint
    else null
  end
$$;

create or replace function public.format_sticker_serial(value bigint)
returns text
language sql
immutable
as $$
  select 'VQR-' || lpad(value::text, greatest(4, char_length(value::text)), '0')
$$;

create table if not exists public.sticker_serial_counters (
  scope text primary key,
  current_value bigint not null check (current_value >= 0)
);

insert into public.sticker_serial_counters (scope, current_value)
values ('stickers', 0)
on conflict (scope) do nothing;

create or replace function public.allocate_sticker_serial_sequence()
returns bigint
language plpgsql
set search_path = public
as $$
declare
  v_next bigint;
begin
  update public.sticker_serial_counters
  set current_value = current_value + 1
  where scope = 'stickers'
  returning current_value into v_next;

  if v_next is null then
    insert into public.sticker_serial_counters (scope, current_value)
    values ('stickers', 1)
    on conflict (scope)
    do update
      set current_value = public.sticker_serial_counters.current_value + 1
    returning current_value into v_next;
  end if;

  return v_next;
end;
$$;

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  owner_name text not null,
  owner_phone text not null,
  plate_number text not null,
  car_make text,
  car_model text,
  emergency_contact_name text not null,
  emergency_contact_phone text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.stickers (
  id uuid primary key default gen_random_uuid(),
  token text not null,
  serial_sequence bigint not null default public.allocate_sticker_serial_sequence(),
  serial_number text not null,
  is_activated boolean not null default false,
  vehicle_id uuid,
  activated_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.stickers
  add column if not exists serial_sequence bigint;

alter table public.stickers
  alter column serial_sequence set default public.allocate_sticker_serial_sequence();

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null,
  sticker_id uuid not null,
  report_type text not null,
  note text,
  reporter_phone text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.scan_logs (
  id uuid primary key default gen_random_uuid(),
  sticker_id uuid not null,
  vehicle_id uuid,
  scan_type text not null,
  ip_address text,
  created_at timestamptz not null default timezone('utc', now())
);

create or replace function public.normalize_vehicle_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.owner_name := trim(new.owner_name);
  new.owner_phone := trim(new.owner_phone);
  new.plate_number := upper(trim(new.plate_number));
  new.car_make := nullif(trim(coalesce(new.car_make, '')), '');
  new.car_model := nullif(trim(coalesce(new.car_model, '')), '');
  new.emergency_contact_name := trim(new.emergency_contact_name);
  new.emergency_contact_phone := trim(new.emergency_contact_phone);
  return new;
end;
$$;

drop trigger if exists vehicles_normalize_fields on public.vehicles;

create trigger vehicles_normalize_fields
before insert or update
on public.vehicles
for each row
execute function public.normalize_vehicle_fields();

create or replace function public.sync_sticker_serial_fields()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  parsed_sequence bigint;
begin
  new.token := upper(trim(new.token));

  if new.serial_sequence is null then
    parsed_sequence := public.parse_sticker_serial(new.serial_number);

    if parsed_sequence is not null then
      new.serial_sequence := parsed_sequence;
    else
      new.serial_sequence := public.allocate_sticker_serial_sequence();
    end if;
  end if;

  new.serial_number := public.format_sticker_serial(new.serial_sequence);
  return new;
end;
$$;

drop trigger if exists stickers_sync_serial_fields on public.stickers;

create trigger stickers_sync_serial_fields
before insert or update of token, serial_sequence, serial_number
on public.stickers
for each row
execute function public.sync_sticker_serial_fields();

update public.vehicles
set
  owner_name = trim(owner_name),
  owner_phone = trim(owner_phone),
  plate_number = upper(trim(plate_number)),
  car_make = nullif(trim(coalesce(car_make, '')), ''),
  car_model = nullif(trim(coalesce(car_model, '')), ''),
  emergency_contact_name = trim(emergency_contact_name),
  emergency_contact_phone = trim(emergency_contact_phone)
where
  owner_name is distinct from trim(owner_name)
  or owner_phone is distinct from trim(owner_phone)
  or plate_number is distinct from upper(trim(plate_number))
  or car_make is distinct from nullif(trim(coalesce(car_make, '')), '')
  or car_model is distinct from nullif(trim(coalesce(car_model, '')), '')
  or emergency_contact_name is distinct from trim(emergency_contact_name)
  or emergency_contact_phone is distinct from trim(emergency_contact_phone);

update public.stickers
set token = upper(trim(token))
where token is distinct from upper(trim(token));

update public.stickers
set serial_sequence = coalesce(
  public.parse_sticker_serial(serial_number),
  public.allocate_sticker_serial_sequence()
)
where serial_sequence is null;

update public.stickers
set serial_number = public.format_sticker_serial(serial_sequence)
where serial_number is distinct from public.format_sticker_serial(serial_sequence);

update public.reports as reports
set vehicle_id = stickers.vehicle_id
from public.stickers as stickers
where reports.sticker_id = stickers.id
  and stickers.vehicle_id is not null
  and reports.vehicle_id is distinct from stickers.vehicle_id;

update public.scan_logs as scan_logs
set vehicle_id = stickers.vehicle_id
from public.stickers as stickers
where scan_logs.sticker_id = stickers.id
  and stickers.vehicle_id is not null
  and scan_logs.vehicle_id is distinct from stickers.vehicle_id;

alter table public.stickers
  alter column serial_sequence set not null;

update public.sticker_serial_counters
set current_value = coalesce(
  (select max(serial_sequence) from public.stickers),
  0
)
where scope = 'stickers';

create unique index if not exists stickers_token_key on public.stickers(token);
create unique index if not exists stickers_serial_number_key on public.stickers(serial_number);
create unique index if not exists stickers_serial_sequence_key on public.stickers(serial_sequence);

create index if not exists stickers_vehicle_id_idx on public.stickers(vehicle_id);
create index if not exists stickers_is_activated_idx on public.stickers(is_activated);
create index if not exists reports_vehicle_id_idx on public.reports(vehicle_id);
create index if not exists reports_sticker_id_idx on public.reports(sticker_id);
create index if not exists reports_created_at_idx on public.reports(created_at desc);
create index if not exists scan_logs_sticker_id_idx on public.scan_logs(sticker_id);
create index if not exists scan_logs_vehicle_id_idx on public.scan_logs(vehicle_id);
create index if not exists scan_logs_created_at_idx on public.scan_logs(created_at desc);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'stickers_vehicle_id_fkey'
  ) then
    alter table public.stickers
      add constraint stickers_vehicle_id_fkey
      foreign key (vehicle_id)
      references public.vehicles(id)
      on delete set null;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'reports_vehicle_id_fkey'
  ) then
    alter table public.reports
      add constraint reports_vehicle_id_fkey
      foreign key (vehicle_id)
      references public.vehicles(id)
      on delete cascade;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'reports_sticker_id_fkey'
  ) then
    alter table public.reports
      add constraint reports_sticker_id_fkey
      foreign key (sticker_id)
      references public.stickers(id)
      on delete cascade;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'scan_logs_sticker_id_fkey'
  ) then
    alter table public.scan_logs
      add constraint scan_logs_sticker_id_fkey
      foreign key (sticker_id)
      references public.stickers(id)
      on delete cascade;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'scan_logs_vehicle_id_fkey'
  ) then
    alter table public.scan_logs
      add constraint scan_logs_vehicle_id_fkey
      foreign key (vehicle_id)
      references public.vehicles(id)
      on delete set null;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'stickers_token_format_check'
  ) then
    alter table public.stickers
      add constraint stickers_token_format_check
      check (token ~ '^[A-HJ-NP-Z2-9]{7,10}$');
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'stickers_serial_sequence_positive_check'
  ) then
    alter table public.stickers
      add constraint stickers_serial_sequence_positive_check
      check (serial_sequence > 0);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'stickers_serial_number_sync_check'
  ) then
    alter table public.stickers
      add constraint stickers_serial_number_sync_check
      check (serial_number = public.format_sticker_serial(serial_sequence));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'stickers_activation_consistency_check'
  ) then
    alter table public.stickers
      add constraint stickers_activation_consistency_check
      check (
        (
          is_activated = false
          and vehicle_id is null
          and activated_at is null
        )
        or (
          is_activated = true
          and vehicle_id is not null
          and activated_at is not null
        )
      );
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'reports_report_type_check'
  ) then
    alter table public.reports
      add constraint reports_report_type_check
      check (report_type in ('wrong_parking', 'accident'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'scan_logs_scan_type_check'
  ) then
    alter table public.scan_logs
      add constraint scan_logs_scan_type_check
      check (scan_type in ('activation', 'public_scan', 'report_submit'));
  end if;
end $$;

create or replace function public.enforce_report_sticker_consistency()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_sticker public.stickers%rowtype;
begin
  select *
  into v_sticker
  from public.stickers
  where id = new.sticker_id;

  if not found then
    raise exception 'Sticker % does not exist for report.', new.sticker_id
      using errcode = '23503';
  end if;

  if not v_sticker.is_activated or v_sticker.vehicle_id is null then
    raise exception 'Reports can only be created for activated stickers.'
      using errcode = '23514';
  end if;

  new.vehicle_id := v_sticker.vehicle_id;
  new.note := nullif(trim(coalesce(new.note, '')), '');
  new.reporter_phone := nullif(trim(coalesce(new.reporter_phone, '')), '');
  return new;
end;
$$;

drop trigger if exists reports_sync_vehicle_id on public.reports;

create trigger reports_sync_vehicle_id
before insert or update of sticker_id, vehicle_id, note, reporter_phone
on public.reports
for each row
execute function public.enforce_report_sticker_consistency();

create or replace function public.enforce_scan_log_consistency()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_sticker public.stickers%rowtype;
begin
  select *
  into v_sticker
  from public.stickers
  where id = new.sticker_id;

  if not found then
    raise exception 'Sticker % does not exist for scan log.', new.sticker_id
      using errcode = '23503';
  end if;

  if not v_sticker.is_activated or v_sticker.vehicle_id is null then
    raise exception 'Scan type % requires an activated sticker.', new.scan_type
      using errcode = '23514';
  end if;

  new.vehicle_id := v_sticker.vehicle_id;
  new.ip_address := nullif(trim(coalesce(new.ip_address, '')), '');
  return new;
end;
$$;

drop trigger if exists scan_logs_sync_vehicle_id on public.scan_logs;

create trigger scan_logs_sync_vehicle_id
before insert or update of sticker_id, vehicle_id, scan_type, ip_address
on public.scan_logs
for each row
execute function public.enforce_scan_log_consistency();

create or replace function public.protect_activated_sticker_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if old.is_activated then
    if new.is_activated is distinct from old.is_activated then
      raise exception 'Activated stickers cannot be deactivated.'
        using errcode = '23514';
    end if;

    if new.vehicle_id is distinct from old.vehicle_id then
      raise exception 'Activated stickers cannot be reassigned to a different vehicle.'
        using errcode = '23514';
    end if;

    if new.activated_at is distinct from old.activated_at then
      raise exception 'Activated stickers must keep their original activation timestamp.'
        using errcode = '23514';
    end if;

    if new.token is distinct from old.token then
      raise exception 'Activated stickers cannot change token values after sale.'
        using errcode = '23514';
    end if;

    if new.serial_sequence is distinct from old.serial_sequence then
      raise exception 'Activated stickers cannot change serial sequence values.'
        using errcode = '23514';
    end if;

    if new.serial_number is distinct from old.serial_number then
      raise exception 'Activated stickers cannot change serial numbers.'
        using errcode = '23514';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists stickers_protect_activated_fields on public.stickers;

create trigger stickers_protect_activated_fields
before update on public.stickers
for each row
execute function public.protect_activated_sticker_fields();

create or replace function public.generate_sticker_batch(p_tokens text[])
returns table (
  id uuid,
  token text,
  serial_sequence bigint,
  serial_number text,
  is_activated boolean,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tokens text[];
  v_count integer;
  v_start_sequence bigint;
begin
  with normalized_tokens as (
    select upper(trim(value)) as token, ordinality
    from unnest(p_tokens) with ordinality as input(value, ordinality)
    where nullif(trim(value), '') is not null
  ),
  deduped_tokens as (
    select distinct on (token) token, ordinality
    from normalized_tokens
    order by token, ordinality
  )
  select
    coalesce(array_agg(token order by ordinality), '{}'::text[]),
    count(*)
  into v_tokens, v_count
  from deduped_tokens;

  if coalesce(v_count, 0) = 0 then
    return;
  end if;

  update public.sticker_serial_counters
  set current_value = current_value + v_count
  where scope = 'stickers'
  returning current_value - v_count + 1 into v_start_sequence;

  if v_start_sequence is null then
    insert into public.sticker_serial_counters (scope, current_value)
    values ('stickers', v_count)
    on conflict (scope)
    do update
      set current_value = public.sticker_serial_counters.current_value + excluded.current_value
    returning current_value - v_count + 1 into v_start_sequence;
  end if;

  return query
  with numbered_tokens as (
    select
      token,
      (v_start_sequence + ordinality - 1) as serial_sequence
    from unnest(v_tokens) with ordinality as input(token, ordinality)
  ),
  inserted as (
    insert into public.stickers (
      token,
      serial_sequence,
      serial_number,
      is_activated
    )
    select
      token,
      serial_sequence,
      public.format_sticker_serial(serial_sequence),
      false
    from numbered_tokens
    order by serial_sequence
    returning
      stickers.id,
      stickers.token,
      stickers.serial_sequence,
      stickers.serial_number,
      stickers.is_activated,
      stickers.created_at
  )
  select
    inserted.id,
    inserted.token,
    inserted.serial_sequence,
    inserted.serial_number,
    inserted.is_activated,
    inserted.created_at
  from inserted
  order by inserted.serial_sequence;
end;
$$;

create or replace function public.activate_sticker(
  p_token text,
  p_owner_name text,
  p_owner_phone text,
  p_plate_number text,
  p_car_make text default null,
  p_car_model text default null,
  p_emergency_contact_name text default null,
  p_emergency_contact_phone text default null,
  p_ip_address text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sticker public.stickers%rowtype;
  v_vehicle_id uuid;
  v_activated_at timestamptz := timezone('utc', now());
begin
  select *
  into v_sticker
  from public.stickers
  where token = upper(trim(p_token))
  limit 1
  for update;

  if not found then
    return jsonb_build_object(
      'status', 'invalid'
    );
  end if;

  if v_sticker.is_activated then
    return jsonb_build_object(
      'status', 'already_activated',
      'token', v_sticker.token,
      'sticker_id', v_sticker.id,
      'vehicle_id', v_sticker.vehicle_id,
      'activated_at', v_sticker.activated_at
    );
  end if;

  insert into public.vehicles (
    owner_name,
    owner_phone,
    plate_number,
    car_make,
    car_model,
    emergency_contact_name,
    emergency_contact_phone
  )
  values (
    trim(p_owner_name),
    trim(p_owner_phone),
    upper(trim(p_plate_number)),
    nullif(trim(coalesce(p_car_make, '')), ''),
    nullif(trim(coalesce(p_car_model, '')), ''),
    trim(p_emergency_contact_name),
    trim(p_emergency_contact_phone)
  )
  returning id into v_vehicle_id;

  update public.stickers
  set
    vehicle_id = v_vehicle_id,
    is_activated = true,
    activated_at = v_activated_at
  where id = v_sticker.id;

  insert into public.scan_logs (
    sticker_id,
    vehicle_id,
    scan_type,
    ip_address
  )
  values (
    v_sticker.id,
    v_vehicle_id,
    'activation',
    p_ip_address
  );

  return jsonb_build_object(
    'status', 'activated',
    'token', v_sticker.token,
    'sticker_id', v_sticker.id,
    'vehicle_id', v_vehicle_id,
    'activated_at', v_activated_at
  );
end;
$$;
