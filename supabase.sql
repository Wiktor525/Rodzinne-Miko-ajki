create extension if not exists pgcrypto;
create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  excludes text[] not null default '{}',
  created_at timestamptz not null default now()
);
create table if not exists public.access_codes (
  participant_id uuid primary key references public.participants(id) on delete cascade,
  code_hash text not null,
  result_name text not null,
  used boolean not null default false,
  used_at timestamptz
);
alter table public.participants enable row level security;
alter table public.access_codes enable row level security;
-- Dostęp do tabel ma wyłącznie backend używający klucza service role.
-- Nie dodawaj publicznych polityk RLS dla tych tabel.

-- Początkowa lista rodzinna. INSERT nie dubluje osób przy ponownym uruchomieniu SQL.
insert into public.participants(name, excludes) values
 ('Zosia', array['Mariola']),
 ('Mariola', '{}'),
 ('Jędrek', array['Mariola']),
 ('Dorota', '{}'),
 ('Wiktor', '{}'),
 ('Sławomir', '{}'),
 ('Basia', '{}'),
 ('Milena Z', '{}'),
 ('Gabrysia', '{}'),
 ('Mariusz', '{}'),
 ('Zuzia', '{}'),
 ('Malwina', '{}'),
 ('Małgorzata', '{}'),
 ('Milena B', '{}'),
 ('Kuba', '{}'),
 ('Marzena', '{}'),
 ('Ola', '{}')
on conflict (name) do nothing;
