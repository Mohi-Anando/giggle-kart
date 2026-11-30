create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  changed_by uuid references auth.users(id),
  old_status text,
  new_status text not null check (new_status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  created_at timestamptz not null default now()
);
alter table public.admin_profiles enable row level security;
alter table public.order_status_history enable row level security;
revoke all on public.admin_profiles, public.order_status_history from anon, authenticated;
grant select, insert, update, delete on public.admin_profiles, public.order_status_history to service_role;
grant select on public.admin_profiles to authenticated;
drop policy if exists "admins read own profile" on public.admin_profiles;
create policy "admins read own profile" on public.admin_profiles for select to authenticated using (auth.uid() = user_id);
drop policy if exists "admins manage orders" on public.orders;
create policy "admins manage orders" on public.orders for all to authenticated using (
  exists (select 1 from public.admin_profiles where user_id = auth.uid())
) with check (
  exists (select 1 from public.admin_profiles where user_id = auth.uid())
);
grant select, update on public.orders to authenticated;
drop policy if exists "admins read order status history" on public.order_status_history;
create policy "admins read order status history" on public.order_status_history for select to authenticated using (
  exists (select 1 from public.admin_profiles where user_id = auth.uid())
);
drop policy if exists "admins add order status history" on public.order_status_history;
create policy "admins add order status history" on public.order_status_history for insert to authenticated with check (
  auth.uid() = changed_by and exists (select 1 from public.admin_profiles where user_id = auth.uid())
);
grant select, insert on public.order_status_history to authenticated;
create or replace function public.record_order_status_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.status is distinct from new.status then
    new.updated_at := now();
    insert into public.order_status_history (order_id, changed_by, old_status, new_status)
    values (new.id, auth.uid(), old.status, new.status);
  end if;
  return new;
end;
$$;
drop trigger if exists order_status_change_history on public.orders;
create trigger order_status_change_history before update of status on public.orders for each row execute function public.record_order_status_change();
