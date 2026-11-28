-- Huellitas — esquema de base de datos real (Supabase / Postgres)
--
-- Cómo usarlo:
--   1. Crear un proyecto gratuito en https://supabase.com
--   2. Ir a "SQL Editor" → pegar este archivo completo → Run
--   3. Ir a "Project settings" → "API" y copiar:
--        - Project URL            -> VITE_SUPABASE_URL
--        - anon public API key    -> VITE_SUPABASE_ANON_KEY
--      Pegarlas en un archivo .env (ver .env.example)
--
-- Modela la misma relación que ya usaba la app en memoria:
--   shelters (refugios)   1 ──< households (hogares adoptantes)
--   households (hogar)    1 ──< pets (mascotas)
--   shelters              1 ──< listings (mascotas en adopción, sin hogar)
--   households             ──< messages (chat con la mentora)

create extension if not exists "pgcrypto";

-- --- Refugios ----------------------------------------------------------
create table if not exists shelters (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  city text,
  status text not null default 'Pendiente de revisión'
    check (status in ('Activo', 'Pendiente de revisión', 'Suspendido')),
  joined date not null default current_date
);

-- --- Hogares adoptantes (1 o 2 personas: individual o pareja) -----------
create table if not exists households (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  members text[] not null,
  email text not null,
  city text,
  shelter_id uuid references shelters(id) on delete cascade,
  status text not null default 'En adaptación'
    check (status in ('En adaptación', 'Al día', 'Requiere seguimiento', 'Suspendido')),
  alert boolean not null default false,
  joined date not null default current_date
);

-- --- Mascotas (siempre pertenecen a un hogar) --------------------------
create table if not exists pets (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  species text not null default 'Perro',
  breed text,
  sex text,
  age text,
  weight text,
  photo_url text,
  vaccines jsonb not null default '[]',
  tasks jsonb not null default '[]',
  created_at timestamptz not null default now()
);

-- --- Mascotas en adopción (publicadas por el refugio, sin hogar todavía) -
create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  shelter_id uuid not null references shelters(id) on delete cascade,
  name text not null,
  species text not null default 'Perro',
  breed text,
  sex text,
  age text,
  description text,
  photo_url text,
  created_at timestamptz not null default now()
);

-- --- Equipo de administración (super admin / moderador) -----------------
create table if not exists admins (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  role text not null default 'Moderador' check (role in ('Super admin', 'Moderador')),
  status text not null default 'Activo' check (status in ('Activo', 'Suspendido')),
  joined date not null default current_date
);

-- --- Historial de auditoría del panel de admin --------------------------
create table if not exists audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_name text not null,
  admin_role text not null,
  action text not null,
  target text,
  created_at timestamptz not null default now()
);

-- --- Chat persistente con la mentora (por hogar) ------------------------
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  sender text not null check (sender in ('me', 'mentora')),
  text text not null,
  created_at timestamptz not null default now()
);

-- --- Mentoras (equipo de acompañamiento que el refugio asigna a cada
--     hogar) -------------------------------------------------------------
create table if not exists mentors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status text
);

-- A qué mentora está asignado cada hogar (null = todavía sin asignar).
alter table households add column if not exists mentor_id uuid references mentors(id) on delete set null;

-- --- Mensajería directa refugio ↔ familia (separada del chat con la
--     mentora: acá habla directo el refugio con el hogar) ----------------
create table if not exists shelter_messages (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  sender text not null check (sender in ('familia', 'refugio')),
  text text not null,
  created_at timestamptz not null default now()
);

-- --- Parámetros globales de la plataforma (una sola fila) ---------------
create table if not exists platform_settings (
  id int primary key default 1,
  require_shelter_verification boolean not null default true,
  auto_alerts boolean not null default true,
  allow_new_signups boolean not null default true,
  maintenance_mode boolean not null default false,
  check (id = 1)
);
insert into platform_settings (id) values (1) on conflict (id) do nothing;

-- Mentoras de ejemplo (el refugio las asigna a cada hogar desde "Familias").
insert into mentors (name, status) values
  ('Marina Acosta', 'En línea · suele responder rápido'),
  ('Lucas Fernández', 'Responde por la tarde'),
  ('Rocío Páez', 'En línea · suele responder rápido')
on conflict do nothing;

-- -------------------------------------------------------------------
-- Row Level Security: cada quien ve/edita lo suyo; el catálogo público
-- (refugios activos y mascotas en adopción) es legible por cualquiera.
-- La distinción moderador vs. super admin (gestionar el equipo de admins
-- y la configuración global de la plataforma es exclusivo del super admin)
-- también se valida acá, no solo en el frontend — ver las políticas de
-- "admins" y "platform_settings" más abajo.
-- -------------------------------------------------------------------
alter table shelters enable row level security;
alter table households enable row level security;
alter table pets enable row level security;
alter table listings enable row level security;
alter table admins enable row level security;
alter table audit_log enable row level security;
alter table messages enable row level security;
alter table platform_settings enable row level security;
alter table mentors enable row level security;
alter table shelter_messages enable row level security;

-- Refugios: lectura pública (para el catálogo de adopción), escritura solo
-- del propio refugio o de un admin.
create policy "refugios: lectura pública" on shelters for select using (true);
create policy "refugios: el propio refugio edita su fila" on shelters for update
  using (auth.uid() = auth_user_id);
create policy "refugios: cualquier usuario autenticado puede registrarse" on shelters for insert
  with check (auth.uid() = auth_user_id);

-- Hogares: cada hogar ve y edita el suyo; el refugio ve los suyos.
create policy "hogares: el propio hogar ve su fila" on households for select
  using (auth.uid() = auth_user_id or shelter_id in (select id from shelters where auth_user_id = auth.uid()));
create policy "hogares: el propio hogar edita su fila" on households for update
  using (auth.uid() = auth_user_id or shelter_id in (select id from shelters where auth_user_id = auth.uid()));
create policy "hogares: alta en el registro" on households for insert
  with check (auth.uid() = auth_user_id);

-- Mascotas: visibles/editables por el hogar dueño o el refugio de ese hogar.
create policy "mascotas: hogar o refugio" on pets for select
  using (
    household_id in (
      select id from households
      where auth_user_id = auth.uid()
         or shelter_id in (select id from shelters where auth_user_id = auth.uid())
    )
  );
create policy "mascotas: alta/edición por el hogar o su refugio" on pets for all
  using (
    household_id in (
      select id from households
      where auth_user_id = auth.uid()
         or shelter_id in (select id from shelters where auth_user_id = auth.uid())
    )
  );

-- Mascotas en adopción: catálogo público, solo el refugio dueño edita.
create policy "fichas de adopción: lectura pública" on listings for select using (true);
create policy "fichas de adopción: solo el refugio dueño administra" on listings for all
  using (shelter_id in (select id from shelters where auth_user_id = auth.uid()));

-- Chat: solo el hogar dueño de la conversación.
create policy "chat: solo el hogar dueño" on messages for all
  using (household_id in (select id from households where auth_user_id = auth.uid()));

-- Mentoras: lectura para cualquier usuario autenticado (para elegir en el
-- selector del refugio y mostrar el nombre al hogar); solo un admin las
-- da de alta o edita.
create policy "mentoras: lectura para autenticados" on mentors for select
  using (auth.role() = 'authenticated');
create policy "mentoras: solo admins administran" on mentors for all
  using (auth.uid() in (select auth_user_id from admins));

-- Mensajería directa refugio↔familia: solo el hogar dueño o el refugio de
-- ese hogar pueden leer/escribir su propio hilo.
create policy "mensajes directos: hogar o refugio dueño" on shelter_messages for all
  using (
    household_id in (
      select id from households
      where auth_user_id = auth.uid()
         or shelter_id in (select id from shelters where auth_user_id = auth.uid())
    )
  );

-- Admins y auditoría: solo usuarios autenticados como admin pueden leer;
-- dar de alta, editar o borrar OTRAS cuentas de admin, y tocar la
-- configuración global de la plataforma, es exclusivo del super admin (la
-- separación moderador/super admin ya no vive solo en el frontend: un
-- moderador logueado que intente estas operaciones directo contra la base
-- es rechazado acá, no solo escondido en la UI).
create policy "admins: lectura para admins" on admins for select
  using (auth.uid() in (select auth_user_id from admins));
create policy "admins: alta solo super admin" on admins for insert
  with check (auth.uid() in (select auth_user_id from admins where role = 'Super admin'));
create policy "admins: edición solo super admin" on admins for update
  using (auth.uid() in (select auth_user_id from admins where role = 'Super admin'));
create policy "admins: baja solo super admin" on admins for delete
  using (auth.uid() in (select auth_user_id from admins where role = 'Super admin'));

create policy "auditoría: lectura/escritura para admins" on audit_log for all
  using (auth.uid() in (select auth_user_id from admins));

create policy "configuración: lectura para todos" on platform_settings for select using (true);
create policy "configuración: edición solo super admin" on platform_settings for update
  using (auth.uid() in (select auth_user_id from admins where role = 'Super admin'));

-- Admins (moderador o super admin, por igual): pueden ver y gestionar
-- cualquier hogar o refugio desde el panel de admin — esto es lo que ya
-- hacían updateHousehold/toggleHouseholdStatus/removeHousehold y
-- updateShelterRecord/toggleShelterStatus/approveShelter/removeShelter en
-- el store, pero hasta ahora no tenía respaldo a nivel de base (sin esto,
-- esas acciones las bloqueaba RLS contra un proyecto real).
create policy "hogares: lectura para admins" on households for select
  using (auth.uid() in (select auth_user_id from admins));
create policy "hogares: edición para admins" on households for update
  using (auth.uid() in (select auth_user_id from admins));
-- Eliminar un hogar (no solo suspenderlo) es exclusivo del super admin, en
-- línea con la sección "Roles diferenciados" del README.
create policy "hogares: baja solo super admin" on households for delete
  using (auth.uid() in (select auth_user_id from admins where role = 'Super admin'));

create policy "refugios: edición para admins" on shelters for update
  using (auth.uid() in (select auth_user_id from admins));
create policy "refugios: baja solo super admin" on shelters for delete
  using (auth.uid() in (select auth_user_id from admins where role = 'Super admin'));

create policy "mascotas: lectura para admins" on pets for select
  using (auth.uid() in (select auth_user_id from admins));
-- Las mascotas se borran en cascada al eliminar su hogar/refugio (FK ON
-- DELETE CASCADE); esta política cubre el caso en que se borre solo la
-- fila de la mascota, también exclusivo del super admin.
create policy "mascotas: baja solo super admin" on pets for delete
  using (auth.uid() in (select auth_user_id from admins where role = 'Super admin'));

-- -------------------------------------------------------------------
-- Storage: bucket público para las fotos de mascotas (sacadas con el
-- celular o subidas desde la galería). Lectura pública, escritura para
-- cualquier usuario autenticado.
-- -------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('mascota-fotos', 'mascota-fotos', true)
on conflict (id) do nothing;

create policy "fotos de mascotas: lectura pública"
  on storage.objects for select using (bucket_id = 'mascota-fotos');
create policy "fotos de mascotas: subida por usuarios autenticados"
  on storage.objects for insert to authenticated with check (bucket_id = 'mascota-fotos');
