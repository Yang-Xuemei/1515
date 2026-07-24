import { useEffect, useState } from 'react';
import { useAuth } from '../lib/auth-context';
import { getDailyMenu, checkTimeWindow, submitOrder } from '../lib/api';
import type { DailyMenu, CartItem, TimeWindowCheck, Dish } from '../types';
import { OrderConfirmModal } from '../components/OrderConfirmModal';
import {
  CalendarDays,
  Clock,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Coffee,
  Salad,
  Utensils,
  AlertCircle,
  Check,
} from 'lucide-react';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  '套餐': <Utensils className="w-4 h-4" />,
  '单品': <Salad className="w-4 h-4" />,
  '饮品': <Coffee className="w-4 h-4" />,
};

const CATEGORY_COLORS: Record<string, string> = {
  '套餐': 'bg-orange-50 text-orange-700 border-orange-200',
  '单品': 'bg-green-50 text-green-700 border-green-200',
  '饮品': 'bg-blue-50 text-blue-700 border-blue-200',
};

export default function MenuPage() {
  const { profile } = useAuth();
  const today = new Date().toISOString().slice(0, 10);
  const [date] = useState(today);
  const [menu, setMenu] = useState<DailyMenu | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [timeWindow, setTimeWindow] = useState<TimeWindowCheck | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('全部');
  const [note, setNote] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [m, tw] = await Promise.all([getDailyMenu(date), checkTimeWindow(date)]);
      setMenu(m);
      setTimeWindow(tw);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [date]);

  const addToCart = (dish: Dish) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.dish_id === dish.id);
      if (existing) {
        return prev.map((i) => (i.dish_id === dish.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { dish_id: dish.id, dish_name: dish.name, price: dish.price, unit: dish.unit, quantity: 1 }];
    });
  };

  const updateQuantity = (dishId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.dish_id === dishId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (dishId: string) => {
    setCart((prev) => prev.filter((i) => i.dish_id !== dishId));
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const handleSubmitOrder = async () => {
    setSubmitError('');
    setSubmitting(true);
    try {
      await submitOrder(date, cart, note || undefined);
      setSubmitSuccess(true);
      setConfirmOpen(false);
      setCart([]);
      setNote('');
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const availableDishes = (menu?.daily_menu_items || [])
    .map((mi) => mi.dishes)
    .filter((d): d is Dish => !!d && d.status === '启用');

  const filteredDishes = filterCategory === '全部'
    ? availableDishes
    : availableDishes.filter((d) => d.category === filterCategory);

  const inWindow = timeWindow?.in_window ?? false;

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <div className="text-sm text-gray-500">加载中...</div>
      </div>
    );
  }

  if (submitSuccess) {
    return (
      <div className="text-center py-20">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">预订成功</h2>
        <p className="text-sm text-gray-500 mb-6">您的订单已提交，请等待管理员确认</p>
        <button
          onClick={() => { setSubmitSuccess(false); loadData(); }}
          className="px-6 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          查看我的订单
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">今日点餐</h1>
        <div className="flex items-center gap-3 text-sm text-gray-600 flex-wrap">
          <span className="flex items-center gap-1">
            <CalendarDays className="w-4 h-4" />
            {date}
          </span>
          {timeWindow && (
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              订餐时段：{timeWindow.window_start.slice(0, 5)} - {timeWindow.window_end.slice(0, 5)}
            </span>
          )}
          <span className={`px-2 py-0.5 rounded text-xs font-medium ${inWindow ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
            {inWindow ? '可下单' : '非订餐时段'}
          </span>
        </div>
      </div>

      {!menu || !menu.published ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <div className="text-4xl mb-3">📋</div>
          <p className="text-gray-500">今日菜单尚未发布</p>
        </div>
      ) : availableDishes.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <div className="text-4xl mb-3">🍽️</div>
          <p className="text-gray-500">今日菜单暂无可用菜品</p>
        </div>
      ) : (
        <>
          {/* 分类筛选 */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {['全部', '套餐', '单品', '饮品'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  filterCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {cat !== '全部' && CATEGORY_ICONS[cat]}
                {cat}
              </button>
            ))}
          </div>

          {/* 菜品列表 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDishes.map((dish) => {
              const inCart = cart.find((i) => i.dish_id === dish.id);
              return (
                <div
                  key={dish.id}
                  className="bg-white rounded-2xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900 truncate">{dish.name}</h3>
                        <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-medium border ${CATEGORY_COLORS[dish.category]}`}>
                          {CATEGORY_ICONS[dish.category]}
                          {dish.category}
                        </span>
                      </div>
                      {dish.description && (
                        <p className="text-xs text-gray-500 line-clamp-2">{dish.description}</p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-lg font-bold text-red-600">¥{dish.price.toFixed(2)}</div>
                      <div className="text-xs text-gray-400">/ {dish.unit}</div>
                    </div>
                  </div>

                  {inCart ? (
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                      <div className="text-sm text-gray-600">
                        已选 <span className="font-semibold text-blue-600">{inCart.quantity}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(dish.id, -1)}
                          className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => updateQuantity(dish.id, 1)}
                          className="w-7 h-7 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => removeFromCart(dish.id)}
                          className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart(dish)}
                      disabled={!inWindow}
                      className="mt-3 w-full py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      加入餐车
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* 底部购物车栏 */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 lg:left-64 bg-white border-t border-gray-200 shadow-lg z-20">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
            <div className="relative flex-shrink-0">
              <ShoppingCart className="w-6 h-6 text-blue-600" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-gray-500">共 {cartCount} 份</div>
              <div className="text-lg font-bold text-red-600">¥{cartTotal.toFixed(2)}</div>
            </div>
            <button
              onClick={() => setConfirmOpen(true)}
              disabled={!inWindow}
              className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              title={!inWindow ? `订餐时段为 ${timeWindow?.window_start?.slice(0, 5)} - ${timeWindow?.window_end?.slice(0, 5)}` : ''}
            >
              提交订单
            </button>
          </div>
        </div>
      )}

      {/* 确认弹窗 */}
      <OrderConfirmModal
        open={confirmOpen}
        items={cart}
        date={date}
        timeWindowInfo={timeWindow ? `订餐时段：${timeWindow.window_start?.slice(0, 5)} - ${timeWindow.window_end?.slice(0, 5)}` : undefined}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleSubmitOrder}
        loading={submitting}
      />

      {submitError && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-red-600 text-white rounded-lg shadow-lg text-sm flex items-center gap-2 z-30">
          <AlertCircle className="w-4 h-4" />
          {submitError}
          <button onClick={() => setSubmitError('')} className="ml-2 hover:opacity-70">×</button>
        </div>
      )}
    </div>
  );
}
