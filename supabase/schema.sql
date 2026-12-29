-- =====================================================================
-- CAKRA SABHA CONNECT 2027 — Fondasi Backend Supabase
-- Jalankan di Supabase SQL Editor (idempoten: aman dijalankan ulang).
-- Catatan: anon key bersifat public; keamanan data dijamin oleh RLS.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. Tabel
-- ---------------------------------------------------------------------

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  role text not null default 'Anggota'
    check (role in ('Admin','Ketua Umum','Wakil Ketua','Sekretaris','Bendahara','Koordinator Divisi','Anggota')),
  division text,
  photo_url text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.dues (
  id uuid primary key default gen_random_uuid(),
  year integer not null default 2027,
  member_id uuid references public.members(id) on delete cascade,
  member_name text not null,
  month integer not null check (month between 1 and 12),
  status text not null default 'Belum Dibayar'
    check (status in ('Belum Dibayar','Menunggu Verifikasi','Sudah Dibayar','Perlu Koreksi')),
  amount numeric(12,2) not null default 0 check (amount >= 0),
  paid_at date,
  proof_path text,
  note text,
  verified_by uuid references public.members(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (year, member_id, month)
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  source text not null,
  type text not null check (type in ('Masuk','Keluar')),
  note text not null,
  amount numeric(12,2) not null check (amount >= 0),
  proof_path text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.attendance_sessions (
  id uuid primary key default gen_random_uuid(),
  event_id text not null,
  token text not null unique,
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null,
  opens_at time,
  closes_at time,
  active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  event_id text not null,
  event_title text,
  session_id uuid references public.attendance_sessions(id) on delete set null,
  member_id uuid references public.members(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  division text,
  status text not null default 'Hadir'
    check (status in ('Hadir','Terlambat','Izin','Sakit','Dinas Organisasi','Tidak Hadir')),
  note text,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, name)
);

alter table public.attendance add column if not exists session_id uuid references public.attendance_sessions(id) on delete set null;
create unique index if not exists idx_attendance_session_name on public.attendance(session_id, name) where session_id is not null;
create unique index if not exists idx_attendance_session_user on public.attendance(session_id, user_id) where user_id is not null;

create table if not exists public.approvals (
  id uuid primary key default gen_random_uuid(),
  number text,
  author text,
  division text,
  category text,
  title text not null,
  description text,
  date date,
  file_path text,
  note text,
  status text not null default 'Menunggu'
    check (status in ('Menunggu','Disetujui','Ditolak','Perlu Revisi')),
  decided_by uuid references public.members(id) on delete set null,
  decided_at timestamptz,
  log jsonb not null default '[]'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.aspirations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Aspirasi',
  body text not null,
  name text,
  contact text,
  file_path text,
  date date default current_date,
  status text not null default 'Diterima'
    check (status in ('Diterima','Dalam Pemeriksaan','Diproses','Selesai','Tidak Dapat Ditindaklanjuti')),
  reply text,
  publik text not null default 'Tidak' check (publik in ('Tidak','Ya')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.archives (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  number text,
  category text,
  date date,
  author text,
  division text,
  description text,
  file_path text,
  url text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null default 'Foto' check (type in ('Foto','Video')),
  description text,
  date date,
  category text,
  activity text,
  division text,
  file_path text,
  url text,
  kind text not null default 'Dokumentasi' check (kind in ('Dokumentasi','Prestasi')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor uuid references auth.users(id) on delete set null,
  actor_role text,
  action text not null,
  table_name text not null,
  record_id text,
  detail jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_members_user on public.members(user_id);
create index if not exists idx_dues_member on public.dues(year, member_id);
create index if not exists idx_attendance_event on public.attendance(event_id);
create index if not exists idx_attendance_session on public.attendance(session_id);
create index if not exists idx_attendance_tokens_event on public.attendance_sessions(event_id, expires_at desc);
create index if not exists idx_audit_created on public.audit_logs(created_at desc);

-- ---------------------------------------------------------------------
-- 2. Fungsi pembantu peran (SECURITY DEFINER agar tidak rekursif terhadap RLS members)
-- ---------------------------------------------------------------------

create or replace function public.csa_role()
returns text language sql stable security definer set search_path = public as $$
  select coalesce(
    (select role from public.members where user_id = auth.uid() limit 1),
    'Anggota'
  );
$$;

create or replace function public.csa_is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select public.csa_role() = 'Admin';
$$;

create or replace function public.csa_is_chair()
returns boolean language sql stable security definer set search_path = public as $$
  select public.csa_role() in ('Admin','Ketua Umum','Wakil Ketua');
$$;

create or replace function public.csa_is_secretary()
returns boolean language sql stable security definer set search_path = public as $$
  select public.csa_role() in ('Admin','Ketua Umum','Sekretaris');
$$;

create or replace function public.csa_is_treasurer()
returns boolean language sql stable security definer set search_path = public as $$
  select public.csa_role() in ('Admin','Ketua Umum','Bendahara');
$$;

-- Token presensi dinamis: hanya pengurus (Sekretaris/Ketua/Admin) yang menerbitkan
create or replace function public.csa_issue_attendance_token(
  p_event_id text,
  p_ttl_seconds integer default 300,
  p_opens_at time default null,
  p_closes_at time default null
)
returns public.attendance_sessions
language plpgsql security definer set search_path = public as $$
declare v_ttl integer := greatest(30, least(coalesce(p_ttl_seconds, 300), 3600));
begin
  if not public.csa_is_secretary() then
    raise exception 'Hanya Sekretaris/Ketua/Admin yang dapat menerbitkan token presensi';
  end if;
  return query insert into public.attendance_sessions
    (event_id, token, expires_at, opens_at, closes_at, created_by)
    values (p_event_id, encode(gen_random_bytes(24), 'hex'), now() + make_interval(secs => v_ttl), p_opens_at, p_closes_at, auth.uid())
    returning *;
end;
$$;

-- Validasi token + kedaluwarsa + jendela waktu kegiatan
create or replace function public.csa_verify_attendance_token(
  p_event_id text,
  p_token text
)
returns table (valid boolean, reason text, session_id uuid)
language plpgsql stable security definer set search_path = public as $$
declare s public.attendance_sessions;
begin
  select * into s from public.attendance_sessions where token = p_token and event_id = p_event_id;
  if not found then
    return query select false, 'Token tidak dikenal atau tidak cocok dengan kegiatan', null::uuid; return;
  end if;
  if not s.active then
    return query select false, 'Token sudah dinonaktifkan', s.id; return;
  end if;
  if now() > s.expires_at then
    return query select false, 'Token kedaluwarsa; minta QR baru', s.id; return;
  end if;
  if s.opens_at is not null and s.closes_at is not null then
    if (now() at time zone 'Asia/Jakarta')::time not between s.opens_at and s.closes_at then
      return query select false, 'Di luar jendela waktu presensi kegiatan', s.id; return;
    end if;
  end if;
  return query select true, 'Token valid', s.id;
end;
$$;

create or replace function public.csa_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_members_updated on public.members;
create trigger trg_members_updated before update on public.members
  for each row execute function public.csa_touch_updated_at();
drop trigger if exists trg_dues_updated on public.dues;
create trigger trg_dues_updated before update on public.dues
  for each row execute function public.csa_touch_updated_at();
drop trigger if exists trg_transactions_updated on public.transactions;
create trigger trg_transactions_updated before update on public.transactions
  for each row execute function public.csa_touch_updated_at();
drop trigger if exists trg_attendance_updated on public.attendance;
create trigger trg_attendance_updated before update on public.attendance
  for each row execute function public.csa_touch_updated_at();
drop trigger if exists trg_approvals_updated on public.approvals;
create trigger trg_approvals_updated before update on public.approvals
  for each row execute function public.csa_touch_updated_at();
drop trigger if exists trg_aspirations_updated on public.aspirations;
create trigger trg_aspirations_updated before update on public.aspirations
  for each row execute function public.csa_touch_updated_at();
drop trigger if exists trg_archives_updated on public.archives;
create trigger trg_archives_updated before update on public.archives
  for each row execute function public.csa_touch_updated_at();
drop trigger if exists trg_gallery_updated on public.gallery;
create trigger trg_gallery_updated before update on public.gallery
  for each row execute function public.csa_touch_updated_at();

-- Audit log otomatis (append-only)
create or replace function public.csa_audit_trigger()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs (actor, actor_role, action, table_name, record_id, detail)
  values (
    auth.uid(),
    public.csa_role(),
    tg_op,
    tg_table_name,
    coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id'),
    case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end
  );
  return null;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['members','dues','transactions','attendance','approvals','aspirations','archives','gallery'] loop
    execute format('drop trigger if exists trg_audit_%I on public.%I', t, t);
    execute format('create trigger trg_audit_%I after insert or update or delete on public.%I for each row execute function public.csa_audit_trigger()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 3. Row Level Security
--    Anggota: baca data organisasi, kirim presensi & aspirasi, lihat data sendiri.
--    Pengurus: hak tulis sesuai tugas (Ketua, Sekretaris, Bendahara, Admin).
-- ---------------------------------------------------------------------

alter table public.members             enable row level security;
alter table public.attendance_sessions enable row level security;
alter table public.dues                enable row level security;
alter table public.transactions enable row level security;
alter table public.attendance   enable row level security;
alter table public.approvals    enable row level security;
alter table public.aspirations  enable row level security;
alter table public.archives     enable row level security;
alter table public.gallery      enable row level security;
alter table public.audit_logs   enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.members, public.dues, public.transactions,
  public.attendance, public.approvals, public.aspirations, public.archives, public.gallery to authenticated;
grant select, insert, update on public.attendance_sessions to authenticated;
grant select on public.audit_logs to authenticated;
grant execute on function public.csa_role(), public.csa_is_admin(), public.csa_is_chair(),
  public.csa_is_secretary(), public.csa_is_treasurer(),
  public.csa_issue_attendance_token(text, integer, time, time),
  public.csa_verify_attendance_token(text, text) to authenticated;

-- members
drop policy if exists "members_read" on public.members;
create policy "members_read" on public.members for select to authenticated using (true);
drop policy if exists "members_insert_staff" on public.members;
create policy "members_insert_staff" on public.members for insert to authenticated
  with check (public.csa_is_secretary());
drop policy if exists "members_update_staff" on public.members;
create policy "members_update_staff" on public.members for update to authenticated
  using (public.csa_is_secretary() or user_id = auth.uid())
  with check (public.csa_is_secretary() or (user_id = auth.uid() and role = public.csa_role()));
drop policy if exists "members_delete_admin" on public.members;
create policy "members_delete_admin" on public.members for delete to authenticated
  using (public.csa_is_admin());

-- dues (Bendahara & Admin/Ketua)
drop policy if exists "dues_read" on public.dues;
create policy "dues_read" on public.dues for select to authenticated using (true);
drop policy if exists "dues_insert_treasurer" on public.dues;
create policy "dues_insert_treasurer" on public.dues for insert to authenticated
  with check (public.csa_is_treasurer());
drop policy if exists "dues_update_treasurer" on public.dues;
create policy "dues_update_treasurer" on public.dues for update to authenticated
  using (public.csa_is_treasurer()) with check (public.csa_is_treasurer());
drop policy if exists "dues_delete_treasurer" on public.dues;
create policy "dues_delete_treasurer" on public.dues for delete to authenticated
  using (public.csa_is_treasurer());

-- transactions (Bendahara & Admin/Ketua)
drop policy if exists "transactions_read" on public.transactions;
create policy "transactions_read" on public.transactions for select to authenticated using (true);
drop policy if exists "transactions_insert_treasurer" on public.transactions;
create policy "transactions_insert_treasurer" on public.transactions for insert to authenticated
  with check (public.csa_is_treasurer());
drop policy if exists "transactions_update_treasurer" on public.transactions;
create policy "transactions_update_treasurer" on public.transactions for update to authenticated
  using (public.csa_is_treasurer()) with check (public.csa_is_treasurer());
drop policy if exists "transactions_delete_treasurer" on public.transactions;
create policy "transactions_delete_treasurer" on public.transactions for delete to authenticated
  using (public.csa_is_treasurer());

-- attendance_sessions (token QR dinamis: terbitkan & kelola hanya pengurus)
drop policy if exists "sessions_read_staff" on public.attendance_sessions;
create policy "sessions_read_staff" on public.attendance_sessions for select to authenticated
  using (public.csa_is_secretary() or created_by = auth.uid());
drop policy if exists "sessions_insert_staff" on public.attendance_sessions;
create policy "sessions_insert_staff" on public.attendance_sessions for insert to authenticated
  with check (public.csa_is_secretary());
drop policy if exists "sessions_update_staff" on public.attendance_sessions;
create policy "sessions_update_staff" on public.attendance_sessions for update to authenticated
  using (public.csa_is_secretary()) with check (public.csa_is_secretary());

-- attendance (anggota kirim presensi sendiri; Sekretaris/Ketua/Admin kelola)
drop policy if exists "attendance_read" on public.attendance;
create policy "attendance_read" on public.attendance for select to authenticated using (true);
drop policy if exists "attendance_insert_self" on public.attendance;
create policy "attendance_insert_self" on public.attendance for insert to authenticated
  with check (user_id = auth.uid() or public.csa_is_secretary());
drop policy if exists "attendance_update_staff" on public.attendance;
create policy "attendance_update_staff" on public.attendance for update to authenticated
  using (public.csa_is_secretary()) with check (public.csa_is_secretary());
drop policy if exists "attendance_delete_staff" on public.attendance;
create policy "attendance_delete_staff" on public.attendance for delete to authenticated
  using (public.csa_is_secretary());

-- approvals (semua bisa mengajukan; Ketua/Admin memutuskan)
drop policy if exists "approvals_read" on public.approvals;
create policy "approvals_read" on public.approvals for select to authenticated using (true);
drop policy if exists "approvals_insert_auth" on public.approvals;
create policy "approvals_insert_auth" on public.approvals for insert to authenticated
  with check (created_by = auth.uid() or public.csa_is_chair());
drop policy if exists "approvals_decide_chair" on public.approvals;
create policy "approvals_decide_chair" on public.approvals for update to authenticated
  using (public.csa_is_chair()) with check (public.csa_is_chair());
drop policy if exists "approvals_delete_admin" on public.approvals;
create policy "approvals_delete_admin" on public.approvals for delete to authenticated
  using (public.csa_is_admin());

-- aspirations / SAPA (anonimitas tidak dijamin: penulis melihat miliknya; Ketua/Admin memoderasi)
drop policy if exists "aspirations_read" on public.aspirations;
create policy "aspirations_read" on public.aspirations for select to authenticated
  using (created_by = auth.uid() or publik = 'Ya' or public.csa_is_chair());
drop policy if exists "aspirations_insert_auth" on public.aspirations;
create policy "aspirations_insert_auth" on public.aspirations for insert to authenticated
  with check (created_by = auth.uid());
drop policy if exists "aspirations_moderate_chair" on public.aspirations;
create policy "aspirations_moderate_chair" on public.aspirations for update to authenticated
  using (public.csa_is_chair()) with check (public.csa_is_chair());
drop policy if exists "aspirations_delete_admin" on public.aspirations;
create policy "aspirations_delete_admin" on public.aspirations for delete to authenticated
  using (public.csa_is_admin());

-- archives (Sekretaris/Ketua/Admin)
drop policy if exists "archives_read" on public.archives;
create policy "archives_read" on public.archives for select to authenticated using (true);
drop policy if exists "archives_insert_secretary" on public.archives;
create policy "archives_insert_secretary" on public.archives for insert to authenticated
  with check (public.csa_is_secretary());
drop policy if exists "archives_update_secretary" on public.archives;
create policy "archives_update_secretary" on public.archives for update to authenticated
  using (public.csa_is_secretary()) with check (public.csa_is_secretary());
drop policy if exists "archives_delete_secretary" on public.archives;
create policy "archives_delete_secretary" on public.archives for delete to authenticated
  using (public.csa_is_secretary());

-- gallery & prestasi (Sekretaris/Ketua/Admin)
drop policy if exists "gallery_read" on public.gallery;
create policy "gallery_read" on public.gallery for select to authenticated using (true);
drop policy if exists "gallery_insert_secretary" on public.gallery;
create policy "gallery_insert_secretary" on public.gallery for insert to authenticated
  with check (public.csa_is_secretary());
drop policy if exists "gallery_update_secretary" on public.gallery;
create policy "gallery_update_secretary" on public.gallery for update to authenticated
  using (public.csa_is_secretary()) with check (public.csa_is_secretary());
drop policy if exists "gallery_delete_secretary" on public.gallery;
create policy "gallery_delete_secretary" on public.gallery for delete to authenticated
  using (public.csa_is_secretary());

-- audit_logs (append-only; ditulis trigger SECURITY DEFINER)
drop policy if exists "audit_read_staff" on public.audit_logs;
create policy "audit_read_staff" on public.audit_logs for select to authenticated
  using (public.csa_is_secretary());
-- audit_logs hanya ditulis oleh trigger SECURITY DEFINER (append-only)

-- ---------------------------------------------------------------------
-- 4. Storage privat untuk berkas (opsional, dipakai CSA_API.uploadFile)
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('csa-files', 'csa-files', false)
on conflict (id) do nothing;

drop policy if exists "csa_files_read_auth" on storage.objects;
create policy "csa_files_read_auth" on storage.objects for select to authenticated
  using (bucket_id = 'csa-files' and
         ((storage.foldername(name))[1] = auth.uid()::text or public.csa_is_secretary()));
drop policy if exists "csa_files_insert_own" on storage.objects;
create policy "csa_files_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'csa-files' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "csa_files_update_own" on storage.objects;
create policy "csa_files_update_own" on storage.objects for update to authenticated
  using (bucket_id = 'csa-files' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "csa_files_delete_staff" on storage.objects;
create policy "csa_files_delete_staff" on storage.objects for delete to authenticated
  using (bucket_id = 'csa-files' and (public.csa_is_secretary() or (storage.foldername(name))[1] = auth.uid()::text));
