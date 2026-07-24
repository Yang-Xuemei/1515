-- 企业内部订餐系统 Schema
-- 幂等非破坏性 DDL

-- ============================================================
-- 1. 用户资料表（扩展 auth.users）
-- ============================================================
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  phone text not null unique,
  department text not null,
  created_at timestamptz not null default now()
);

create index if not exists user_profiles_username_idx on public.user_profiles(username);
create index if not exists user_profiles_phone_idx on public.user_profiles(phone);

-- ============================================================
-- 2. 用户角色表（identity-layer 元数据）
-- ============================================================
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 3. 菜品库
-- ============================================================
create table if not exists public.dishes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric(10, 2) not null check (price >= 0),
  unit text not null default '份',
  description text,
  image_url text,
  category text not null check (category in ('套餐', '单品', '饮品')),
  status text not null default '启用' check (status in ('启用', '禁用')),
  created_at timestamptz not null default now()
);

create index if not exists dishes_category_idx on public.dishes(category);
create index if not exists dishes_status_idx on public.dishes(status);

-- ============================================================
-- 4. 每日菜单
-- ============================================================
create table if not exists public.daily_menus (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists daily_menus_date_idx on public.daily_menus(date);

-- ============================================================
-- 5. 每日菜单项（菜品关联）
-- ============================================================
create table if not exists public.daily_menu_items (
  id uuid primary key default gen_random_uuid(),
  menu_id uuid not null references public.daily_menus(id) on delete cascade,
  dish_id uuid not null references public.dishes(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (menu_id, dish_id)
);

create index if not exists daily_menu_items_menu_id_idx on public.daily_menu_items(menu_id);
create index if not exists daily_menu_items_dish_id_idx on public.daily_menu_items(dish_id);

-- ============================================================
-- 6. 订单
-- ============================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.user_profiles(id) on delete cascade,
  date date not null,
  status text not null default '已提交' check (status in ('已提交', '已确认', '已完成', '已取消')),
  total_price numeric(10, 2) not null default 0,
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

create index if not exists orders_user_id_idx on public.orders(user_id);
create index if not exists orders_date_idx on public.orders(date);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_user_date_idx on public.orders(user_id, date);

-- ============================================================
-- 7. 订单明细（价格快照）
-- ============================================================
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  dish_id uuid references public.dishes(id) on delete set null,
  dish_name_snapshot text not null,
  dish_price_snapshot numeric(10, 2) not null,
  unit_snapshot text not null default '份',
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists order_items_dish_id_idx on public.order_items(dish_id);

-- ============================================================
-- 8. 每日订餐时间窗配置
-- ============================================================
create table if not exists public.daily_settings (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  start_time time not null default '08:00:00',
  end_time time not null default '10:30:00',
  created_at timestamptz not null default now()
);

create index if not exists daily_settings_date_idx on public.daily_settings(date);

-- ============================================================
-- 启用 RLS
-- ============================================================
alter table public.user_profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.dishes enable row level security;
alter table public.daily_menus enable row level security;
alter table public.daily_menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.daily_settings enable row level security;

-- ============================================================
-- 辅助函数：检查管理员身份
-- ============================================================
create or replace function public.is_admin() returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  return exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and is_admin = true
  );
end;
$$;

-- ============================================================
-- 触发器：同步 user_profiles 与首次注册设为管理员
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  is_first_user boolean;
begin
  is_first_user := not exists (select 1 from public.user_roles limit 1);

  insert into public.user_profiles (id, username, phone, department)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'phone',
    coalesce(new.raw_user_meta_data->>'department', '未分配')
  );

  insert into public.user_roles (user_id, is_admin)
  values (new.id, is_first_user);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 自动确认邮箱（禁用邮箱验证邮件）
create or replace function public.auto_confirm_email()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.email_confirmed_at is null then
    update auth.users set email_confirmed_at = now() where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_auto_confirm on auth.users;
create trigger on_auth_user_auto_confirm
  after insert on auth.users
  for each row execute function public.auto_confirm_email();

-- ============================================================
-- RLS 策略
-- ============================================================

-- user_profiles
do $$ begin
  if not exists (select 1 from pg_policies where policyname = 'user_profiles_select' and tablename = 'user_profiles') then
    create policy "user_profiles_select" on public.user_profiles
    for select to authenticated
    using ((select auth.uid()) = id or (select public.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where policyname = 'user_profiles_update_own' and tablename = 'user_profiles') then
    create policy "user_profiles_update_own" on public.user_profiles
    for update to authenticated
    using ((select auth.uid()) = id);
  end if;
end $$;

-- user_roles (仅允许查看自身；admin 管理通过 RPC)
do $$ begin
  if not exists (select 1 from pg_policies where policyname = 'user_roles_select_own' and tablename = 'user_roles') then
    create policy "user_roles_select_own" on public.user_roles
    for select to authenticated
    using ((select auth.uid()) = user_id or (select public.is_admin()));
  end if;
end $$;

-- dishes: 所有人可读；admin 可写
do $$ begin
  if not exists (select 1 from pg_policies where policyname = 'dishes_select' and tablename = 'dishes') then
    create policy "dishes_select" on public.dishes
    for select to authenticated
    using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'dishes_insert_admin' and tablename = 'dishes') then
    create policy "dishes_insert_admin" on public.dishes
    for insert to authenticated
    with check ((select public.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where policyname = 'dishes_update_admin' and tablename = 'dishes') then
    create policy "dishes_update_admin" on public.dishes
    for update to authenticated
    using ((select public.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where policyname = 'dishes_delete_admin' and tablename = 'dishes') then
    create policy "dishes_delete_admin" on public.dishes
    for delete to authenticated
    using ((select public.is_admin()));
  end if;
end $$;

-- daily_menus: 所有人可读；admin 可写
do $$ begin
  if not exists (select 1 from pg_policies where policyname = 'daily_menus_select' and tablename = 'daily_menus') then
    create policy "daily_menus_select" on public.daily_menus
    for select to authenticated
    using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'daily_menus_insert_admin' and tablename = 'daily_menus') then
    create policy "daily_menus_insert_admin" on public.daily_menus
    for insert to authenticated
    with check ((select public.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where policyname = 'daily_menus_update_admin' and tablename = 'daily_menus') then
    create policy "daily_menus_update_admin" on public.daily_menus
    for update to authenticated
    using ((select public.is_admin()));
  end if;
end $$;

-- daily_menu_items
do $$ begin
  if not exists (select 1 from pg_policies where policyname = 'daily_menu_items_select' and tablename = 'daily_menu_items') then
    create policy "daily_menu_items_select" on public.daily_menu_items
    for select to authenticated
    using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'daily_menu_items_insert_admin' and tablename = 'daily_menu_items') then
    create policy "daily_menu_items_insert_admin" on public.daily_menu_items
    for insert to authenticated
    with check ((select public.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where policyname = 'daily_menu_items_delete_admin' and tablename = 'daily_menu_items') then
    create policy "daily_menu_items_delete_admin" on public.daily_menu_items
    for delete to authenticated
    using ((select public.is_admin()));
  end if;
end $$;

-- orders: 用户仅能看自己的；admin 可看全部
do $$ begin
  if not exists (select 1 from pg_policies where policyname = 'orders_select' and tablename = 'orders') then
    create policy "orders_select" on public.orders
    for select to authenticated
    using ((select auth.uid()) = user_id or (select public.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where policyname = 'orders_insert_own' and tablename = 'orders') then
    create policy "orders_insert_own" on public.orders
    for insert to authenticated
    with check ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'orders_update_admin' and tablename = 'orders') then
    create policy "orders_update_admin" on public.orders
    for update to authenticated
    using ((select public.is_admin()));
  end if;
end $$;

-- order_items: 通过 order 关联权限
do $$ begin
  if not exists (select 1 from pg_policies where policyname = 'order_items_select' and tablename = 'order_items') then
    create policy "order_items_select" on public.order_items
    for select to authenticated
    using (
      exists (
        select 1 from public.orders
        where orders.id = order_items.order_id
          and (orders.user_id = (select auth.uid()) or (select public.is_admin()))
      )
    );
  end if;
  if not exists (select 1 from pg_policies where policyname = 'order_items_insert_own' and tablename = 'order_items') then
    create policy "order_items_insert_own" on public.order_items
    for insert to authenticated
    with check (
      exists (
        select 1 from public.orders
        where orders.id = order_items.order_id
          and orders.user_id = (select auth.uid())
      )
    );
  end if;
end $$;

-- daily_settings: 所有人可读；admin 可写
do $$ begin
  if not exists (select 1 from pg_policies where policyname = 'daily_settings_select' and tablename = 'daily_settings') then
    create policy "daily_settings_select" on public.daily_settings
    for select to authenticated
    using (true);
  end if;
  if not exists (select 1 from pg_policies where policyname = 'daily_settings_insert_admin' and tablename = 'daily_settings') then
    create policy "daily_settings_insert_admin" on public.daily_settings
    for insert to authenticated
    with check ((select public.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where policyname = 'daily_settings_update_admin' and tablename = 'daily_settings') then
    create policy "daily_settings_update_admin" on public.daily_settings
    for update to authenticated
    using ((select public.is_admin()));
  end if;
end $$;

-- ============================================================
-- GRANT
-- ============================================================
grant select, insert, update on public.user_profiles to authenticated;
grant select on public.user_roles to authenticated;
grant select, insert, update, delete on public.dishes to authenticated;
grant select, insert, update on public.daily_menus to authenticated;
grant select, insert, delete on public.daily_menu_items to authenticated;
grant select, insert, update on public.orders to authenticated;
grant select, insert on public.order_items to authenticated;
grant select, insert, update on public.daily_settings to authenticated;

-- ============================================================
-- RPC 函数
-- ============================================================

-- 提交订单（带时间窗校验和去重）
create or replace function public.submit_order(
  p_date date,
  p_items jsonb,
  p_note text default null
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_order_id uuid;
  v_total numeric(10, 2) := 0;
  v_item jsonb;
  v_start_time time;
  v_end_time time;
  v_now time;
  v_dish record;
begin
  if v_user_id is null then
    raise exception '未登录';
  end if;

  -- 检查当天是否已有订单
  if exists (select 1 from public.orders where user_id = v_user_id and date = p_date and status != '已取消') then
    raise exception '当天已有订单';
  end if;

  -- 获取当日时间窗
  select start_time, end_time into v_start_time, v_end_time
  from public.daily_settings where date = p_date;

  if v_start_time is null then
    -- 使用默认时间窗
    v_start_time := '08:00:00'::time;
    v_end_time := '10:30:00'::time;
  end if;

  -- 检查时间窗（基于服务器当前时间）
  v_now := (now() at time zone 'Asia/Shanghai')::time;
  if v_now < v_start_time or v_now > v_end_time then
    raise exception '非订餐时段，当前时间 %，允许时间 % - %', v_now, v_start_time, v_end_time;
  end if;

  -- 检查当日菜单已发布
  if not exists (select 1 from public.daily_menus where date = p_date and published = true) then
    raise exception '当日菜单尚未发布';
  end if;

  -- 创建订单
  insert into public.orders (user_id, date, status, total_price, note)
  values (v_user_id, p_date, '已提交', 0, p_note)
  returning id into v_order_id;

  -- 处理明细
  for v_item in select * from jsonb_array_elements(p_items) loop
    select id, name, price, unit into v_dish
    from public.dishes
    where id = (v_item->>'dish_id')::uuid and status = '启用';

    if v_dish.id is null then
      raise exception '菜品不存在或已禁用';
    end if;

    insert into public.order_items (order_id, dish_id, dish_name_snapshot, dish_price_snapshot, unit_snapshot, quantity)
    values (
      v_order_id,
      v_dish.id,
      v_dish.name,
      v_dish.price,
      v_dish.unit,
      (v_item->>'quantity')::integer
    );

    v_total := v_total + v_dish.price * (v_item->>'quantity')::integer;
  end loop;

  -- 更新订单总价
  update public.orders set total_price = v_total where id = v_order_id;

  return v_order_id;
end;
$$;

-- 管理员更新订单状态（遵循状态机）
create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_new_status text
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_current_status text;
begin
  if not (select public.is_admin()) then
    raise exception '无权限';
  end if;

  if p_new_status not in ('已提交', '已确认', '已完成', '已取消') then
    raise exception '无效状态';
  end if;

  select status into v_current_status from public.orders where id = p_order_id;

  if v_current_status is null then
    raise exception '订单不存在';
  end if;

  -- 状态机校验：已提交 → 已确认 → 已完成；任何状态 → 已取消（仅管理员）
  if p_new_status = '已取消' then
    -- 允许从任何状态取消
    null;
  elsif p_new_status = '已提交' then
    raise exception '不能回到已提交状态';
  elsif p_new_status = '已确认' and v_current_status != '已提交' then
    raise exception '只能从已提交状态变为已确认';
  elsif p_new_status = '已完成' and v_current_status != '已确认' then
    raise exception '只能从已确认状态变为已完成';
  end if;

  update public.orders set status = p_new_status where id = p_order_id;
end;
$$;

-- 当日汇总（按菜品统计）
create or replace function public.admin_get_daily_summary(p_date date)
returns table (
  dish_id uuid,
  dish_name text,
  unit text,
  total_quantity bigint
)
language plpgsql security definer set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception '无权限';
  end if;

  return query
  select
    oi.dish_id,
    oi.dish_name_snapshot,
    oi.unit_snapshot,
    sum(oi.quantity)::bigint
  from public.order_items oi
  join public.orders o on o.id = oi.order_id
  where o.date = p_date and o.status != '已取消'
  group by oi.dish_id, oi.dish_name_snapshot, oi.unit_snapshot
  order by oi.dish_name_snapshot;
end;
$$;

-- 检查时间窗（供前端调用）
create or replace function public.check_order_time_window(p_date date)
returns table (
  in_window boolean,
  window_start time,
  window_end time,
  now_time time
)
language plpgsql security definer set search_path = ''
as $$
declare
  v_start time;
  v_end time;
  v_now time;
begin
  select ds.start_time, ds.end_time into v_start, v_end
  from public.daily_settings ds where ds.date = p_date;

  if v_start is null then
    v_start := '08:00:00'::time;
    v_end := '10:30:00'::time;
  end if;

  v_now := (now() at time zone 'Asia/Shanghai')::time;

  in_window := v_now >= v_start and v_now <= v_end;
  window_start := v_start;
  window_end := v_end;
  now_time := v_now;
  return next;
end;
$$;

-- 管理员获取所有订单（带筛选）
create or replace function public.admin_list_orders(
  p_date date default null,
  p_department text default null,
  p_status text default null
)
returns table (
  id uuid,
  user_id uuid,
  username text,
  department text,
  date date,
  status text,
  total_price numeric,
  note text,
  created_at timestamptz
)
language plpgsql security definer set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception '无权限';
  end if;

  return query
  select
    o.id, o.user_id, up.username, up.department,
    o.date, o.status, o.total_price, o.note, o.created_at
  from public.orders o
  join public.user_profiles up on up.id = o.user_id
  where (p_date is null or o.date = p_date)
    and (p_department is null or up.department = p_department)
    and (p_status is null or o.status = p_status)
  order by o.created_at desc;
end;
$$;

-- RPC GRANT
grant execute on function public.is_admin() to authenticated;
grant execute on function public.submit_order(date, jsonb, text) to authenticated;
grant execute on function public.admin_update_order_status(uuid, text) to authenticated;
grant execute on function public.admin_get_daily_summary(date) to authenticated;
grant execute on function public.check_order_time_window(date) to authenticated;
grant execute on function public.admin_list_orders(date, text, text) to authenticated;
