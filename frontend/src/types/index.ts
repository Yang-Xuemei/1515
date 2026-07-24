export interface UserProfile {
  id: string;
  username: string;
  phone: string;
  department: string;
  created_at: string;
}

export interface Dish {
  id: string;
  name: string;
  price: number;
  unit: string;
  description: string | null;
  image_url: string | null;
  category: '套餐' | '单品' | '饮品';
  status: '启用' | '禁用';
  created_at: string;
}

export interface DailyMenu {
  id: string;
  date: string;
  published: boolean;
  created_at: string;
  daily_menu_items?: DailyMenuItem[];
}

export interface DailyMenuItem {
  id: string;
  menu_id: string;
  dish_id: string;
  dishes?: Dish;
  created_at: string;
}

export type OrderStatus = '已提交' | '已确认' | '已完成' | '已取消';

export interface Order {
  id: string;
  user_id: string;
  date: string;
  status: OrderStatus;
  total_price: number;
  note: string | null;
  created_at: string;
  order_items?: OrderItem[];
  user_profiles?: UserProfile;
}

export interface OrderItem {
  id: string;
  order_id: string;
  dish_id: string | null;
  dish_name_snapshot: string;
  dish_price_snapshot: number;
  unit_snapshot: string;
  quantity: number;
  created_at: string;
}

export interface DailySetting {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  created_at: string;
}

export interface CartItem {
  dish_id: string;
  dish_name: string;
  price: number;
  unit: string;
  quantity: number;
}

export interface TimeWindowCheck {
  in_window: boolean;
  window_start: string;
  window_end: string;
  now_time: string;
}

export interface DailySummaryRow {
  dish_id: string;
  dish_name: string;
  unit: string;
  total_quantity: number;
}
