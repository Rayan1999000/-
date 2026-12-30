create table public.kv (
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  k text not null,
  v text,
  updated_at timestamptz not null default now(),
  primary key (owner, k)
);
alter table public.kv enable row level security;
create policy "own rows" on public.kv for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

create function public.touch() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;
create trigger kv_touch before update on public.kv
  for each row execute function public.touch();

-- live sync
alter publication supabase_realtime add table public.kv;

-- صلاحية التطبيق على الجدول
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.kv to authenticated;
