-- ============================================================================
-- iDea Thit POS — Multi-Tenant Supabase PostgreSQL Schema (Retail + Cafe/F&B)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. SHOPS (Tenants)
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business_mode text not null default 'hybrid' check (business_mode in ('retail', 'fnb', 'hybrid')),
  phone text,
  address text,
  currency text not null default 'MMK',
  tax_rate numeric(5,2) not null default 0,
  service_charge_rate numeric(5,2) not null default 0,
  receipt_footer text default 'Thank you for your visit!',
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. STAFF & ROLES
create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  auth_user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  role text not null default 'cashier' check (role in ('owner', 'manager', 'cashier', 'kitchen')),
  pin_hash text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name_en text not null,
  name_my text,
  mode_scope text not null default 'both' check (mode_scope in ('retail', 'fnb', 'both')),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 4. PRODUCTS (Supports Retail SKU/Stock + Cafe/F&B Modifiers & Kitchen Routing)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  sku text,
  barcode text,
  name_en text not null,
  name_my text,
  item_type text not null default 'retail' check (item_type in ('retail', 'fnb')),
  cost_price numeric(12,2) not null default 0,
  sell_price numeric(12,2) not null default 0,
  track_stock boolean not null default true,
  stock_qty numeric(12,2) not null default 0,
  low_stock_threshold numeric(12,2) not null default 5,
  unit text not null default 'pcs',
  send_to_kitchen boolean not null default false,
  modifiers jsonb not null default '[]'::jsonb, -- e.g. [{"name":"Ice","options":["Less","Normal"]},{"name":"Sugar","options":["50%","100%"]}]
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. INVENTORY LOGS
create table if not exists public.inventory_logs (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  staff_id uuid references public.staff(id) on delete set null,
  change_type text not null check (change_type in ('restock', 'sale', 'refund', 'adjustment', 'waste')),
  qty_change numeric(12,2) not null,
  note text,
  created_at timestamptz not null default now()
);

-- 6. DINING TABLES (Cafe / F&B)
create table if not exists public.dining_tables (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  table_code text not null,
  zone text default 'Main',
  seats int not null default 4,
  status text not null default 'available' check (status in ('available', 'occupied', 'reserved', 'billing')),
  active_sale_id uuid,
  created_at timestamptz not null default now()
);

-- 7. CUSTOMERS (Loyalty + Credit / အကြွေး)
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  full_name text not null,
  phone text,
  points int not null default 0,
  credit_balance numeric(12,2) not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. SHIFTS (Cash Drawer / Z-Report)
create table if not exists public.shifts (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  staff_id uuid references public.staff(id) on delete set null,
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  opening_cash numeric(12,2) not null default 0,
  expected_cash numeric(12,2) not null default 0,
  actual_cash numeric(12,2),
  status text not null default 'open' check (status in ('open', 'closed')),
  notes text
);

-- 9. SALES (Invoices & Open F&B Orders)
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  invoice_no text not null,
  shift_id uuid references public.shifts(id) on delete set null,
  staff_id uuid references public.staff(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  table_id uuid references public.dining_tables(id) on delete set null,
  order_type text not null default 'retail' check (order_type in ('retail', 'dine_in', 'takeaway', 'delivery')),
  status text not null default 'completed' check (status in ('open', 'held', 'completed', 'voided', 'refunded')),
  kitchen_status text default 'none' check (kitchen_status in ('none', 'pending', 'preparing', 'ready', 'served')),
  subtotal numeric(12,2) not null default 0,
  discount_amount numeric(12,2) not null default 0,
  tax_amount numeric(12,2) not null default 0,
  service_charge numeric(12,2) not null default 0,
  grand_total numeric(12,2) not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. SALE ITEMS
create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  qty numeric(12,2) not null default 1,
  unit_price numeric(12,2) not null default 0,
  cost_price numeric(12,2) not null default 0,
  line_total numeric(12,2) not null default 0,
  modifiers_selected jsonb not null default '[]'::jsonb,
  item_note text,
  kot_printed boolean not null default false
);

-- 11. PAYMENTS (Supports Split Payment: Cash + KBZPay + WavePay + AYA Pay + Credit)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  sale_id uuid not null references public.sales(id) on delete cascade,
  method text not null check (method in ('cash', 'kbzpay', 'wavepay', 'ayapay', 'card', 'credit')),
  amount numeric(12,2) not null default 0,
  reference_no text,
  paid_at timestamptz not null default now()
);

-- ============================================================================
-- INDEXES
-- ============================================================================
create index if not exists idx_products_shop_barcode on public.products (shop_id, barcode);
create index if not exists idx_sales_shop_created on public.sales (shop_id, created_at desc);
create index if not exists idx_sales_kitchen on public.sales (shop_id, kitchen_status) where kitchen_status <> 'none';
create index if not exists idx_sale_items_sale on public.sale_items (sale_id);
create index if not exists idx_payments_sale on public.payments (sale_id);

-- ============================================================================
-- UPDATED_AT TRIGGER
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

do $$
declare
  t text;
begin
  foreach t in array array['shops', 'staff', 'products', 'customers', 'sales'] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', t, t);
    execute format('create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();', t, t);
  end loop;
end $$;

-- ============================================================================
-- ROW LEVEL SECURITY (Multi-Tenant Isolation)
-- ============================================================================
alter table public.shops enable row level security;
alter table public.staff enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.inventory_logs enable row level security;
alter table public.dining_tables enable row level security;
alter table public.customers enable row level security;
alter table public.shifts enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.payments enable row level security;

-- Helper: returns shop_ids belonging to the authenticated staff member
create or replace function public.user_shop_ids()
returns setof uuid
language sql
security definer
stable
as $$
  select shop_id from public.staff where auth_user_id = auth.uid() and is_active = true;
$$;

-- Example tenant policy (repeat or customize per role as needed)
drop policy if exists "tenant_access_products" on public.products;
create policy "tenant_access_products" on public.products
  for all using (shop_id in (select public.user_shop_ids()));

drop policy if exists "tenant_access_sales" on public.sales;
create policy "tenant_access_sales" on public.sales
  for all using (shop_id in (select public.user_shop_ids()));
