import { supabase } from './supabase';
import type { Dish, DailyMenu, Order, DailySetting, TimeWindowCheck, DailySummaryRow, CartItem } from '../types';

// ========== 菜品 ==========
export async function listDishes(status?: '启用' | '禁用') {
  let q = supabase.from('dishes').select('*').order('created_at', { ascending: false });
  if (status) q = q.eq('status', status);
  const { data, error } = await q;
  if (error) throw error;
  return data as Dish[];
}

export async function createDish(dish: Omit<Dish, 'id' | 'created_at'>) {
  const { data, error } = await supabase.from('dishes').insert(dish).select().single();
  if (error) throw error;
  return data as Dish;
}

export async function updateDish(id: string, updates: Partial<Dish>) {
  const { data, error } = await supabase.from('dishes').update(updates).eq('id', id).select().single();
  if (error) throw error;
  return data as Dish;
}

export async function deleteDish(id: string) {
  const { error } = await supabase.from('dishes').delete().eq('id', id);
  if (error) {
    if (error.code === '23503') {
      throw new Error('该菜品已被历史订单引用，无法删除，仅可设为禁用');
    }
    throw error;
  }
}

// ========== 每日菜单 ==========
export async function getDailyMenu(date: string) {
  const { data, error } = await supabase
    .from('daily_menus')
    .select('*, daily_menu_items(*, dishes(*))')
    .eq('date', date)
    .maybeSingle();
  if (error) throw error;
  return data as DailyMenu | null;
}

export async function publishDailyMenu(date: string) {
  // upsert 当日菜单，published = true
  const { data: existing } = await supabase
    .from('daily_menus')
    .select('id')
    .eq('date', date)
    .maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from('daily_menus')
      .update({ published: true })
      .eq('id', existing.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('daily_menus')
      .insert({ date, published: true })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}

export async function addDishToMenu(menuId: string, dishId: string) {
  const { data, error } = await supabase
    .from('daily_menu_items')
    .insert({ menu_id: menuId, dish_id: dishId })
    .select()
    .single();
  if (error) {
    if (error.code === '23505') {
      throw new Error('该菜品已在当日菜单中');
    }
    throw error;
  }
  return data;
}

export async function removeDishFromMenu(menuItemId: string) {
  const { error } = await supabase.from('daily_menu_items').delete().eq('id', menuItemId);
  if (error) throw error;
}

export async function listRecentMenus(limit = 30) {
  const { data, error } = await supabase
    .from('daily_menus')
    .select('*, daily_menu_items(*, dishes(*))')
    .order('date', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data as DailyMenu[];
}

// ========== 订单 ==========
export async function checkTimeWindow(date: string): Promise<TimeWindowCheck> {
  const { data, error } = await supabase.rpc('check_order_time_window', { p_date: date });
  if (error) throw error;
  return (data as TimeWindowCheck[])[0];
}

export async function submitOrder(date: string, items: CartItem[], note?: string) {
  const payload = items.map((i) => ({ dish_id: i.dish_id, quantity: i.quantity }));
  const { data, error } = await supabase.rpc('submit_order', {
    p_date: date,
    p_items: payload,
    p_note: note ?? null,
  });
  if (error) throw error;
  return data as string;
}

export async function getMyOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('date', { ascending: false });
  if (error) throw error;
  return data as Order[];
}

export async function getOrderById(orderId: string) {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*), user_profiles(*)')
    .eq('id', orderId)
    .single();
  if (error) throw error;
  return data as Order;
}

export async function adminUpdateOrderStatus(orderId: string, newStatus: string) {
  const { error } = await supabase.rpc('admin_update_order_status', {
    p_order_id: orderId,
    p_new_status: newStatus,
  });
  if (error) throw error;
}

// ========== 管理员 ==========
export async function adminListOrders(filters: { date?: string; department?: string; status?: string }) {
  const { data, error } = await supabase.rpc('admin_list_orders', {
    p_date: filters.date || null,
    p_department: filters.department || null,
    p_status: filters.status || null,
  });
  if (error) throw error;
  return data as Array<{
    id: string;
    user_id: string;
    username: string;
    department: string;
    date: string;
    status: string;
    total_price: number;
    note: string | null;
    created_at: string;
  }>;
}

export async function adminGetDailySummary(date: string) {
  const { data, error } = await supabase.rpc('admin_get_daily_summary', { p_date: date });
  if (error) throw error;
  return data as DailySummaryRow[];
}

// ========== 设置 ==========
export async function getDailySetting(date: string) {
  const { data, error } = await supabase
    .from('daily_settings')
    .select('*')
    .eq('date', date)
    .maybeSingle();
  if (error) throw error;
  return data as DailySetting | null;
}

export async function saveDailySetting(date: string, startTime: string, endTime: string) {
  const { data: existing } = await supabase
    .from('daily_settings')
    .select('id')
    .eq('date', date)
    .maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from('daily_settings')
      .update({ start_time: startTime, end_time: endTime })
      .eq('id', existing.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('daily_settings')
      .insert({ date, start_time: startTime, end_time: endTime })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}

export async function listDailySettings() {
  const { data, error } = await supabase
    .from('daily_settings')
    .select('*')
    .order('date', { ascending: false });
  if (error) throw error;
  return data as DailySetting[];
}
