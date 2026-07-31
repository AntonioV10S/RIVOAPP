-- =====================================================================
-- ESQUEMA SQL — Plataforma SaaS Multi-tenant de Citas y Notificaciones
-- por WhatsApp para salones de belleza / barberías. Diseñado para
-- Supabase (PostgreSQL + Auth + RLS).
-- =====================================================================
-- Orden de ejecución: correr este archivo completo en el SQL Editor
-- de Supabase (o vía CLI: supabase db push).
--
-- IMPORTANTE: este archivo asume un proyecto Supabase NUEVO (sin datos).
-- Si ya ejecutaste una versión anterior de este esquema (con los
-- estados "en_proceso"/"listo"/"entregado"), resetea la base primero
-- (Supabase → Project Settings → General → "Reset database", o
-- `drop schema public cascade; create schema public;`) antes de correr
-- este archivo, porque los tipos ENUM no se pueden alterar de forma
-- segura vía "create if not exists" cuando cambian sus valores.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Extensiones necesarias
-- ---------------------------------------------------------------------
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
create extension if not exists "btree_gist"; -- necesaria para el constraint de exclusión de horarios

-- ---------------------------------------------------------------------
-- ENUMS
-- ---------------------------------------------------------------------
do $$ begin
  create type subscription_status as enum ('prueba', 'activo', 'suspendido', 'vencido');
exception when duplicate_object then null; end $$;

do $$ begin
  create type user_role as enum ('superadmin', 'admin_empresa', 'operador');
exception when duplicate_object then null; end $$;

-- Flujo real de una cita de salón/barbería (no un flujo de "retiro de pedido"):
-- pendiente     -> agendada pero aún sin confirmar con el cliente
-- confirmada    -> el negocio ya avisó al cliente por WhatsApp (estado por defecto)
-- en_curso      -> el cliente está siendo atendido en este momento
-- completada    -> el servicio terminó con éxito
-- cancelada     -> el negocio o el cliente cancelaron
-- no_asistio    -> el cliente no llegó a la cita
do $$ begin
  create type appointment_status as enum (
    'pendiente', 'confirmada', 'en_curso', 'completada', 'cancelada', 'no_asistio'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type whatsapp_connection_status as enum ('desconectado', 'conectando', 'conectado', 'error');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- TABLA: tenants (empresas / negocios)
-- ---------------------------------------------------------------------
create table if not exists public.tenants (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  owner_email text not null,
  phone text,
  plan text not null default 'basico' check (plan in ('basico', 'pro')),
  subscription_status subscription_status not null default 'prueba',
  trial_ends_at timestamptz not null default (now() + interval '14 days'),
  -- Se llena la primera vez que el negocio pasa a subscription_status='activo'
  -- (pago confirmado); útil para el panel SuperAdmin.
  activated_at timestamptz,
  -- Zona horaria del negocio, usada para calcular correctamente la
  -- ventana de 24h de los recordatorios automáticos (scheduled_date y
  -- scheduled_time se guardan como hora local, sin offset).
  timezone text not null default 'America/Guayaquil',

  -- Plantillas de mensajes automáticos de WhatsApp (editables en Configuración).
  message_template_confirmacion text not null default
    'Hola {{cliente}}, tu cita de "{{servicio}}" en {{negocio}} quedó confirmada para el {{fecha}} a las {{hora}}. ¡Te esperamos!',
  message_template_recordatorio text not null default
    'Hola {{cliente}}, te recordamos tu cita de "{{servicio}}" en {{negocio}} mañana {{fecha}} a las {{hora}}. Si necesitas reagendar, avísanos con tiempo.',
  message_template_completado text not null default
    '¡Gracias por tu visita, {{cliente}}! Esperamos que hayas quedado feliz con tu "{{servicio}}" en {{negocio}}. ¡Te esperamos pronto!',
  enviar_mensaje_completado boolean not null default false,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.tenants is 'Empresas registradas en la plataforma (cada una es un tenant aislado)';

-- ---------------------------------------------------------------------
-- TABLA: profiles (usuarios del sistema, extiende auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  tenant_id uuid references public.tenants(id) on delete cascade,
  full_name text not null,
  role user_role not null default 'admin_empresa',
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'Perfil de cada usuario autenticado; role=superadmin no tiene tenant_id';

-- Un superadmin no pertenece a ningún tenant específico
create index if not exists idx_profiles_tenant on public.profiles(tenant_id);

-- ---------------------------------------------------------------------
-- TABLA: clients (clientes de cada negocio)
-- ---------------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  phone text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_clients_tenant on public.clients(tenant_id);
create index if not exists idx_clients_search on public.clients using gin (
  to_tsvector('spanish', coalesce(name, '') || ' ' || coalesce(phone, ''))
);

-- ---------------------------------------------------------------------
-- TABLA: services (catálogo de servicios de cada negocio)
-- ---------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  duration_minutes int not null default 30 check (duration_minutes > 0),
  price numeric(10, 2) not null default 0 check (price >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.services is 'Catálogo de servicios (nombre, duración, precio) de cada negocio';
create index if not exists idx_services_tenant on public.services(tenant_id);

-- ---------------------------------------------------------------------
-- TABLA: staff (profesionales/empleados que atienden citas)
-- ---------------------------------------------------------------------
create table if not exists public.staff (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  phone text,
  color text not null default '#94A3B8',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.staff is 'Profesionales/empleados de cada negocio; cada uno tiene su propia agenda';
create index if not exists idx_staff_tenant on public.staff(tenant_id);

-- ---------------------------------------------------------------------
-- TABLA: staff_hours (horario semanal recurrente de cada profesional)
-- ---------------------------------------------------------------------
create table if not exists public.staff_hours (
  id uuid primary key default uuid_generate_v4(),
  staff_id uuid not null references public.staff(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6), -- 0=domingo … 6=sábado
  start_time time not null,
  end_time time not null,
  created_at timestamptz not null default now(),
  constraint chk_staff_hours_rango check (end_time > start_time),
  constraint uq_staff_hours_dia unique (staff_id, day_of_week)
);

comment on table public.staff_hours is 'Un profesional sin fila para un día = no trabaja ese día. Sin excepciones puntuales por fecha en v1.';
create index if not exists idx_staff_hours_staff on public.staff_hours(staff_id);

-- ---------------------------------------------------------------------
-- TABLA: appointments (citas)
-- ---------------------------------------------------------------------
create table if not exists public.appointments (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  staff_id uuid not null references public.staff(id) on delete restrict,
  service_id uuid references public.services(id) on delete set null,

  -- Snapshot del servicio al momento de agendar: si luego se edita o
  -- borra el servicio del catálogo, las citas pasadas no cambian.
  service_name text not null,
  price_at_booking numeric(10, 2) not null default 0,
  duration_minutes_at_booking int not null default 30 check (duration_minutes_at_booking > 0),

  scheduled_date date not null,
  scheduled_time time not null,
  notes text,
  status appointment_status not null default 'confirmada',
  created_by uuid references public.profiles(id) on delete set null,

  confirmation_sent_at timestamptz,
  reminder_sent_at timestamptz,
  completion_sent_at timestamptz,

  -- Rango de tiempo ocupado por esta cita, usado para evitar que se
  -- crucen dos citas del mismo profesional (ver constraint más abajo).
  during tsrange generated always as (
    tsrange(
      (scheduled_date + scheduled_time),
      (scheduled_date + scheduled_time) + make_interval(mins => duration_minutes_at_booking)
    )
  ) stored,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Ningún profesional puede tener dos citas activas que se solapen en
  -- el tiempo. Se aplica incluso ante condiciones de carrera (dos
  -- personas agendando al mismo tiempo), a diferencia de una validación
  -- que solo viva en el frontend.
  exclude using gist (
    staff_id with =,
    during with &&
  ) where (status not in ('cancelada', 'no_asistio'))
);

create index if not exists idx_appointments_tenant on public.appointments(tenant_id);
create index if not exists idx_appointments_client on public.appointments(client_id);
create index if not exists idx_appointments_staff on public.appointments(staff_id, scheduled_date);
create index if not exists idx_appointments_date on public.appointments(tenant_id, scheduled_date);
create index if not exists idx_appointments_status on public.appointments(tenant_id, status);
create index if not exists idx_appointments_recordatorio on public.appointments(status, reminder_sent_at)
  where status = 'confirmada' and reminder_sent_at is null;

-- ---------------------------------------------------------------------
-- TABLA: whatsapp_instances (una instancia/sesión por empresa)
-- ---------------------------------------------------------------------
create table if not exists public.whatsapp_instances (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null unique references public.tenants(id) on delete cascade,
  instance_key text not null unique default uuid_generate_v4()::text,
  status whatsapp_connection_status not null default 'desconectado',
  phone_number text,
  qr_code text,
  last_connected_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_whatsapp_tenant on public.whatsapp_instances(tenant_id);

-- ---------------------------------------------------------------------
-- TABLA: whatsapp_logs (registro de envíos y fallos, no interrumpe UX)
-- ---------------------------------------------------------------------
create table if not exists public.whatsapp_logs (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete set null,
  message_type text check (message_type in ('confirmacion', 'recordatorio', 'completado')),
  phone text not null,
  message text not null,
  success boolean not null default false,
  error_detail text,
  created_at timestamptz not null default now()
);

create index if not exists idx_whatsapp_logs_tenant on public.whatsapp_logs(tenant_id);

-- ---------------------------------------------------------------------
-- FUNCIÓN: updated_at automático
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_tenants_updated_at on public.tenants;
create trigger trg_tenants_updated_at before update on public.tenants
  for each row execute function public.set_updated_at();

drop trigger if exists trg_clients_updated_at on public.clients;
create trigger trg_clients_updated_at before update on public.clients
  for each row execute function public.set_updated_at();

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at before update on public.services
  for each row execute function public.set_updated_at();

drop trigger if exists trg_staff_updated_at on public.staff;
create trigger trg_staff_updated_at before update on public.staff
  for each row execute function public.set_updated_at();

drop trigger if exists trg_appointments_updated_at on public.appointments;
create trigger trg_appointments_updated_at before update on public.appointments
  for each row execute function public.set_updated_at();

drop trigger if exists trg_whatsapp_instances_updated_at on public.whatsapp_instances;
create trigger trg_whatsapp_instances_updated_at before update on public.whatsapp_instances
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- FUNCIONES AUXILIARES PARA RLS
-- Se usan SECURITY DEFINER + tabla profiles para evitar recursión RLS.
-- ---------------------------------------------------------------------
create or replace function public.current_tenant_id()
returns uuid
language sql
security definer
stable
set search_path = public
as $$
  select tenant_id from public.profiles where id = auth.uid();
$$;

create or replace function public.is_superadmin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'superadmin'
  );
$$;

-- ---------------------------------------------------------------------
-- ACTIVAR RLS EN TODAS LAS TABLAS
-- ---------------------------------------------------------------------
alter table public.tenants enable row level security;
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.services enable row level security;
alter table public.staff enable row level security;
alter table public.staff_hours enable row level security;
alter table public.appointments enable row level security;
alter table public.whatsapp_instances enable row level security;
alter table public.whatsapp_logs enable row level security;

-- ---------------------------------------------------------------------
-- POLÍTICAS: tenants
-- ---------------------------------------------------------------------
drop policy if exists "tenants_select" on public.tenants;
create policy "tenants_select" on public.tenants
  for select using (
    public.is_superadmin() or id = public.current_tenant_id()
  );

drop policy if exists "tenants_insert_superadmin" on public.tenants;
create policy "tenants_insert_superadmin" on public.tenants
  for insert with check (public.is_superadmin());

-- Nota: el registro público de una nueva empresa se hace vía función
-- RPC "register_tenant" (SECURITY DEFINER, ver más abajo) para permitir
-- que un usuario recién creado (sin tenant aún) pueda crear su propia
-- empresa de forma controlada, sin abrir INSERT libre en la tabla.

drop policy if exists "tenants_update" on public.tenants;
create policy "tenants_update" on public.tenants
  for update using (
    public.is_superadmin() or id = public.current_tenant_id()
  );

drop policy if exists "tenants_delete_superadmin" on public.tenants;
create policy "tenants_delete_superadmin" on public.tenants
  for delete using (public.is_superadmin());

-- ---------------------------------------------------------------------
-- POLÍTICAS: profiles
-- ---------------------------------------------------------------------
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select using (
    public.is_superadmin()
    or id = auth.uid()
    or tenant_id = public.current_tenant_id()
  );

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles
  for update using (id = auth.uid() or public.is_superadmin());

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self" on public.profiles
  for insert with check (id = auth.uid());

-- ---------------------------------------------------------------------
-- POLÍTICAS: clients (aislamiento total por tenant_id)
-- ---------------------------------------------------------------------
drop policy if exists "clients_all" on public.clients;
create policy "clients_all" on public.clients
  for all using (
    public.is_superadmin() or tenant_id = public.current_tenant_id()
  ) with check (
    tenant_id = public.current_tenant_id()
  );

-- ---------------------------------------------------------------------
-- POLÍTICAS: services
-- ---------------------------------------------------------------------
drop policy if exists "services_all" on public.services;
create policy "services_all" on public.services
  for all using (
    public.is_superadmin() or tenant_id = public.current_tenant_id()
  ) with check (
    tenant_id = public.current_tenant_id()
  );

-- ---------------------------------------------------------------------
-- POLÍTICAS: staff
-- ---------------------------------------------------------------------
drop policy if exists "staff_all" on public.staff;
create policy "staff_all" on public.staff
  for all using (
    public.is_superadmin() or tenant_id = public.current_tenant_id()
  ) with check (
    tenant_id = public.current_tenant_id()
  );

-- ---------------------------------------------------------------------
-- POLÍTICAS: staff_hours (el aislamiento se hace vía join a staff.tenant_id)
-- ---------------------------------------------------------------------
drop policy if exists "staff_hours_all" on public.staff_hours;
create policy "staff_hours_all" on public.staff_hours
  for all using (
    public.is_superadmin() or exists (
      select 1 from public.staff s
      where s.id = staff_hours.staff_id and s.tenant_id = public.current_tenant_id()
    )
  ) with check (
    exists (
      select 1 from public.staff s
      where s.id = staff_hours.staff_id and s.tenant_id = public.current_tenant_id()
    )
  );

-- ---------------------------------------------------------------------
-- POLÍTICAS: appointments
-- ---------------------------------------------------------------------
drop policy if exists "appointments_all" on public.appointments;
create policy "appointments_all" on public.appointments
  for all using (
    public.is_superadmin() or tenant_id = public.current_tenant_id()
  ) with check (
    tenant_id = public.current_tenant_id()
  );

-- ---------------------------------------------------------------------
-- POLÍTICAS: whatsapp_instances
-- ---------------------------------------------------------------------
drop policy if exists "whatsapp_instances_all" on public.whatsapp_instances;
create policy "whatsapp_instances_all" on public.whatsapp_instances
  for all using (
    public.is_superadmin() or tenant_id = public.current_tenant_id()
  ) with check (
    tenant_id = public.current_tenant_id()
  );

-- ---------------------------------------------------------------------
-- POLÍTICAS: whatsapp_logs
-- ---------------------------------------------------------------------
drop policy if exists "whatsapp_logs_all" on public.whatsapp_logs;
create policy "whatsapp_logs_all" on public.whatsapp_logs
  for all using (
    public.is_superadmin() or tenant_id = public.current_tenant_id()
  ) with check (
    tenant_id = public.current_tenant_id()
  );

-- =====================================================================
-- RPC: register_tenant
-- Registra una nueva empresa + perfil admin en un solo flujo atómico.
-- Se llama DESPUÉS de que el usuario ya existe en auth.users (signUp).
-- SECURITY DEFINER para poder crear el tenant aunque el usuario aún
-- no tenga profile/tenant_id asignado.
-- =====================================================================
create or replace function public.register_tenant(
  p_tenant_name text,
  p_tenant_slug text,
  p_owner_email text,
  p_full_name text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant_id uuid;
begin
  if auth.uid() is null then
    raise exception 'No autenticado';
  end if;

  if exists (select 1 from public.profiles where id = auth.uid()) then
    raise exception 'El usuario ya tiene un perfil asignado';
  end if;

  insert into public.tenants (name, slug, owner_email)
  values (p_tenant_name, p_tenant_slug, p_owner_email)
  returning id into v_tenant_id;

  insert into public.profiles (id, tenant_id, full_name, role)
  values (auth.uid(), v_tenant_id, p_full_name, 'admin_empresa');

  insert into public.whatsapp_instances (tenant_id, status)
  values (v_tenant_id, 'desconectado');

  return v_tenant_id;
end;
$$;

grant execute on function public.register_tenant(text, text, text, text) to authenticated;

-- =====================================================================
-- RPC: platform_metrics (para el panel SuperAdmin)
-- =====================================================================
create or replace function public.platform_metrics()
returns table (
  total_tenants bigint,
  active_users bigint,
  total_appointments bigint,
  messages_sent bigint,
  tenants_activos bigint,
  tenants_prueba bigint,
  tenants_suspendidos bigint,
  whatsapp_conectados bigint
)
language sql
security definer
stable
set search_path = public
as $$
  select
    (select count(*) from public.tenants),
    (select count(*) from public.profiles where role <> 'superadmin'),
    (select count(*) from public.appointments),
    (select count(*) from public.whatsapp_logs where success = true),
    (select count(*) from public.tenants where subscription_status = 'activo'),
    (select count(*) from public.tenants where subscription_status = 'prueba'),
    (select count(*) from public.tenants where subscription_status in ('suspendido', 'vencido')),
    (select count(*) from public.whatsapp_instances where status = 'conectado')
  where public.is_superadmin();
$$;

grant execute on function public.platform_metrics() to authenticated;

-- =====================================================================
-- RPC: citas_pendientes_recordatorio
-- Usada por el endpoint /api/cron/recordatorios (disparado por el
-- propio whatsapp-service cada pocos minutos) para encontrar citas
-- confirmadas que entran en la ventana de 24h y aún no recibieron su
-- recordatorio. NO es SECURITY DEFINER a propósito: el endpoint de
-- cron consulta con el cliente de service role (que ya bypassa RLS),
-- así que esta función no necesita saltarse RLS por sí misma — si
-- algún día se llama desde el navegador, seguirá respetando el
-- aislamiento por tenant de las políticas ya definidas arriba.
-- =====================================================================
create or replace function public.citas_pendientes_recordatorio()
returns table (
  appointment_id uuid,
  tenant_id uuid,
  cliente_nombre text,
  cliente_telefono text,
  servicio text,
  fecha date,
  hora time,
  negocio text,
  plantilla text
)
language sql
stable
set search_path = public
as $$
  select
    a.id,
    a.tenant_id,
    c.name,
    c.phone,
    a.service_name,
    a.scheduled_date,
    a.scheduled_time,
    t.name,
    t.message_template_recordatorio
  from public.appointments a
  join public.clients c on c.id = a.client_id
  join public.tenants t on t.id = a.tenant_id
  where a.status = 'confirmada'
    and a.reminder_sent_at is null
    and ((a.scheduled_date + a.scheduled_time) at time zone t.timezone)
        between now() and now() + interval '24 hours';
$$;

revoke execute on function public.citas_pendientes_recordatorio() from public;
grant execute on function public.citas_pendientes_recordatorio() to authenticated, service_role;

-- =====================================================================
-- FIN DEL ESQUEMA
-- =====================================================================
