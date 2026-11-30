create extension if not exists pgcrypto with schema extensions;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('GK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  customer_name text not null check (char_length(customer_name) between 2 and 120),
  phone text not null check (phone ~ '^(\+8801|01)[3-9][0-9]{8}$'),
  address text not null check (char_length(address) between 5 and 1000),
  thana text not null check (char_length(thana) between 2 and 120),
  district text not null check (char_length(district) between 2 and 120),
  product_name text not null default 'Girl''s Korean Style Princess Sandals',
  color text not null check (color in ('Brown', 'Off-White')),
  size integer not null check (size between 22 and 31),
  quantity integer not null check (quantity between 1 and 10),
  product_price integer not null check (product_price = 1450),
  delivery_area text not null check (delivery_area in ('Inside Dhaka', 'Sub-Dhaka', 'Outside Dhaka')),
  delivery_charge integer not null,
  total_amount integer not null,
  payment_method text not null default 'Cash on Delivery' check (payment_method = 'Cash on Delivery'),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_prices_match check (
    delivery_charge = case delivery_area when 'Inside Dhaka' then 80 when 'Sub-Dhaka' then 130 else 150 end
    and total_amount = product_price * quantity + delivery_charge
  )
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_phone_idx on public.orders (phone);
alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select, insert, update, delete on public.orders to service_role;

create or replace function public.submit_public_order(
  p_customer_name text,
  p_phone text,
  p_address text,
  p_thana text,
  p_district text,
  p_delivery_area text,
  p_color text,
  p_size integer,
  p_quantity integer default 1
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_delivery integer;
  v_order_number text;
begin
  if p_customer_name is null or char_length(btrim(p_customer_name)) not between 2 and 120
    or p_phone is null or p_phone !~ '^(\+8801|01)[3-9][0-9]{8}$'
    or p_address is null or char_length(btrim(p_address)) not between 5 and 1000
    or p_thana is null or char_length(btrim(p_thana)) not between 2 and 120
    or p_district is null or char_length(btrim(p_district)) not between 2 and 120
    or p_color not in ('Brown', 'Off-White')
    or p_size not between 22 and 31
    or p_quantity not between 1 and 10 then
    raise exception 'Invalid order details';
  end if;

  v_delivery := case p_delivery_area
    when 'Inside Dhaka' then 80
    when 'Sub-Dhaka' then 130
    when 'Outside Dhaka' then 150
    else null
  end;
  if v_delivery is null then raise exception 'Invalid delivery area'; end if;

  if not pg_catalog.pg_try_advisory_xact_lock(pg_catalog.hashtext(p_phone)) then
    raise exception 'Order is being processed';
  end if;
  if exists (
    select 1 from public.orders
    where phone = p_phone and created_at > now() - interval '30 seconds'
  ) then
    raise exception 'Please wait before submitting again';
  end if;

  insert into public.orders (
    customer_name, phone, address, thana, district, delivery_area, color, size,
    quantity, product_price, delivery_charge, total_amount
  ) values (
    btrim(p_customer_name), p_phone, btrim(p_address), btrim(p_thana), btrim(p_district),
    p_delivery_area, p_color, p_size, p_quantity, 1450, v_delivery, 1450 * p_quantity + v_delivery
  ) returning order_number into v_order_number;

  return v_order_number;
end;
$$;

revoke all on function public.submit_public_order(text, text, text, text, text, text, text, integer, integer) from public;
grant execute on function public.submit_public_order(text, text, text, text, text, text, text, integer, integer) to anon, authenticated;
