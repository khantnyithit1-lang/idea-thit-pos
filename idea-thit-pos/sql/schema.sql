-- ============================================================================
-- iDea Thit POS — Phase 1 Multi-Tenant SaaS Schema (Universal Business Engine)
-- Platform Layer (Super Admin) + Core Operational Layer + Industry Extensions
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PLATFORM LAYER (Super Admin)
-- ----------------------------------------------------------------------------
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  business_preset text not null default 'retail'
    check (business_preset in ('retail', 'fnb', 'fashion', 'electronics', 'pharmacy', 'salon', 'wholesale', 'custom')),
  status text not null default 'trial' check (status in ('trial', 'active', 'locked', 'archived')),
  plan text not null default 'pro' check (plan in ('starter', 'pro', 'enterprise')),
  subscription_expires_at timestamptz not null default (now() + interval '14 days'),
  enabled_modules jsonb not null default '{
    "barcode": true,
    "tables_kot": false,
    "modifiers": false,
    "variants": false,
    "imei_warranty": false,
    "batch_expiry": false,
    "appointments_commission": false,
    "wholesale_credit": false,
    "multi_branch": false
  }'::jsonb,
  currency text not null default 'MMK',
  tax_rate numeric(5,2) not null default 0,
  phone text,
  address text,
  receipt_footer text default 'Thank you! Powered by iDea Thit POS',
  owner_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null default 'Main Branch',
  phone text,
  address text,
  is_default boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.subscription_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  action text not null check (action in ('created', 'extended', 'plan_changed', 'locked', 'unlocked')),
  days_added int default 0,
  amount_paid numeric(12,2) default 0,
  note text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. CORE OPERATIONAL LAYER (All Business Models)
-- ----------------------------------------------------------------------------
create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  auth_user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  role text not null default 'cashier' check (role in ('super_admin', 'owner', 'manager', 'cashier', 'kitchen', 'staff')),
  pin_hash text,
  commission_rate numeric(5,2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name_en text not null,
  name_my text,
  accent_color text default '#ff5a1f',
  sort_order int not null default 0
);

create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  item_kind text not null default 'product' check (item_kind in ('product', 'service', 'bundle')),
  sku text,
  barcode text,
  name_en text not null,
  name_my text,
  cost_price numeric(12,2) not null default 0,
  sell_price numeric(12,2) not null default 0,
  wholesale_price numeric(12,2),
  unit text not null default 'pcs',
  track_stock boolean not null default true,
  low_stock_threshold numeric(12,2) not null default 5,
  -- Industry-specific attributes (modifiers, warranty_months, duration_min, variants, etc.)
  metadata jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.branch_stock (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  branch_id uuid not null references public.branches(id) on delete cascade,
  item_id uuid not null references public.catalog_items(id) on delete cascade,
  qty numeric(12,2) not null default 0,
  unique (branch_id, item_id)
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  full_name text not null,
  phone text,
  loyalty_points int not null default 0,
  credit_limit numeric(12,2) not null default 0,
  credit_balance numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.shifts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  staff_id uuid references public.staff(id) on delete set null,
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  opening_cash numeric(12,2) not null default 0,
  expected_cash numeric(12,2) not null default 0,
  actual_cash numeric(12,2),
  status text not null default 'open' check (status in ('open', 'closed'))
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  shift_id uuid references public.shifts(id) on delete set null,
  staff_id uuid references public.staff(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  invoice_no text not null,
  order_type text not null default 'counter', -- counter | dine_in | takeaway | delivery | wholesale | service
  price_tier text not null default 'retail' check (price_tier in ('retail', 'wholesale')),
  status text not null default 'completed' check (status in ('open', 'held', 'completed', 'voided', 'refunded')),
  subtotal numeric(12,2) not null default 0,
  discount_amount numeric(12,2) not null default 0,
  tax_amount numeric(12,2) not null default 0,
  grand_total numeric(12,2) not null default 0,
  metadata jsonb not null default '{}'::jsonb, -- table_code, kitchen_status, delivery_info
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  item_id uuid references public.catalog_items(id) on delete set null,
  item_name text not null,
  qty numeric(12,2) not null default 1,
  unit_price numeric(12,2) not null default 0,
  cost_price numeric(12,2) not null default 0,
  line_total numeric(12,2) not null default 0,
  -- Stores modifiers, imei_serial, warranty_months, assigned_staff_id, batch_no, variant
  item_meta jsonb not null default '{}'::jsonb
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  method text not null check (method in ('cash', 'kbzpay', 'wavepay', 'ayapay', 'card', 'credit')),
  amount numeric(12,2) not null default 0,
  tendered numeric(12,2),
  change_given numeric(12,2),
  paid_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. INDEXES & RLS HELPERS
-- ----------------------------------------------------------------------------
create index if not exists idx_catalog_tenant_barcode on public.catalog_items (tenant_id, barcode);
create index if not exists idx_orders_tenant_created on public.orders (tenant_id, created_at desc);
create index if not exists idx_order_items_order on public.order_items (order_id);
create index if not exists idx_payments_order on public.payments (order_id);

alter table public.tenants enable row level security;
alter table public.branches enable row level security;
alter table public.staff enable row level security;
alter table public.categories enable row level security;
alter table public.catalog_items enable row level security;
alter table public.branch_stock enable row level security;
alter table public.customers enable row level security;
alter table public.shifts enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;

create or replace function public.current_tenant_ids()
returns setof uuid
language sql
security definer
stable
as $$
  select tenant_id from public.staff where auth_user_id = auth.uid() and is_active = true;
$$;

drop policy if exists "tenant_isolation_catalog" on public.catalog_items;
create policy "tenant_isolation_catalog" on public.catalog_items
  for all using (tenant_id in (select public.current_tenant_ids()));

drop policy if exists "tenant_isolation_orders" on public.orders;
create policy "tenant_isolation_orders" on public.orders
  for all using (tenant_id in (select public.current_tenant_ids()));
