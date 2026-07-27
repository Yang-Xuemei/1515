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
  Check,
  Sparkles,
  Heart,
} from 'lucide-react';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  '套餐': <Utensils className="w-3.5 h-3.5"  data-node-id="b5d7d57a-8739-11f1-ab84-c2e530dc194e"/>,
  '单品': <Salad className="w-3.5 h-3.5"  data-node-id="b5d7db38-8739-11f1-ab84-c2e530dc194e"/>,
  '饮品': <Coffee className="w-3.5 h-3.5"  data-node-id="b5d7d66a-8739-11f1-ab84-c2e530dc194e"/>,
};

const CATEGORY_GRADIENT: Record<string, string> = {
  '套餐': 'from-primary-400 to-primary-500 text-white',
  '单品': 'from-secondary-400 to-secondary-500 text-white',
  '饮品': 'from-accent-400 to-accent-500 text-white',
};

const CATEGORY_BG: Record<string, string> = {
  '套餐': 'bg-primary-50 text-primary-600 border-primary-200',
  '单品': 'bg-secondary-50 text-secondary-600 border-secondary-200',
  '饮品': 'bg-accent-50 text-accent-500 border-accent-200',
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

  useEffect(() => { loadData(); }, [date]);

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
      <div className="text-center py-20" data-node-id="b5d7af50-8739-11f1-ab84-c2e530dc194e">
        <div className="relative w-16 h-16 mx-auto mb-4" data-node-id="b5d7a636-8739-11f1-ab84-c2e530dc194e">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-300 to-accent-300 opacity-30 animate-pulse"  data-node-id="b5d787c8-8739-11f1-ab84-c2e530dc194e"/>
          <div className="absolute inset-0 flex items-center justify-center text-3xl animate-bounce-soft" data-node-id="b5d78dae-8739-11f1-ab84-c2e530dc194e">🍱</div>
        </div>
        <div className="text-sm font-semibold text-ink-300" data-node-id="b5d7ab40-8739-11f1-ab84-c2e530dc194e">正在准备今日菜单...</div>
      </div>
    );
  }

  if (submitSuccess) {
    return (
      <div className="text-center py-20 animate-pop" data-node-id="b5d7990c-8739-11f1-ab84-c2e530dc194e">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-[40px] bg-gradient-to-br from-success to-emerald-500 mb-5 shadow-pop animate-bounce-soft" data-node-id="b5d7893a-8739-11f1-ab84-c2e530dc194e">
          <Check className="w-12 h-12 text-white"  data-node-id="b5d7abc2-8739-11f1-ab84-c2e530dc194e"/>
        </div>
        <h2 className="text-2xl font-black text-ink-500 mb-2" data-node-id="b5d78e44-8739-11f1-ab84-c2e530dc194e">预订成功 ✨</h2>
        <p className="text-sm text-ink-300 mb-6" data-node-id="b5d7ac4e-8739-11f1-ab84-c2e530dc194e">您的订单已提交，等待管理员确认哦~</p>
        <button
          onClick={() => { setSubmitSuccess(false); loadData(); }}
          className="anime-btn anime-btn-primary"
         data-node-id="b5d78eda-8739-11f1-ab84-c2e530dc194e">
          查看我的订单
        </button>
      </div>
    );
  }

  return (
    <div data-node-id="b5d7b04a-8739-11f1-ab84-c2e530dc194e">
      {/* 标题区 */}
      <div className="mb-6 anime-card p-5 bg-gradient-to-br from-primary-50 via-cream-50 to-accent-50" data-node-id="b5d79dd0-8739-11f1-ab84-c2e530dc194e">
        <div className="flex items-start justify-between gap-3" data-node-id="b5d7a352-8739-11f1-ab84-c2e530dc194e">
          <div data-node-id="b5d78a0c-8739-11f1-ab84-c2e530dc194e">
            <h1 className="text-2xl font-black gradient-text-primary mb-1 flex items-center gap-2" data-node-id="b5d799a2-8739-11f1-ab84-c2e530dc194e">
              <Heart className="w-6 h-6 text-accent-400" fill="currentColor"  data-node-id="b5d7a6c2-8739-11f1-ab84-c2e530dc194e"/>
              今日点餐
            </h1>
            <div className="flex items-center gap-3 text-sm text-ink-300 flex-wrap mt-2" data-node-id="b5d79e5c-8739-11f1-ab84-c2e530dc194e">
              <span className="flex items-center gap-1 font-semibold" data-node-id="b5d78aac-8739-11f1-ab84-c2e530dc194e">
                <CalendarDays className="w-4 h-4 text-primary-500"  data-node-id="b5d78b38-8739-11f1-ab84-c2e530dc194e"/>
                {date}
              </span>
              {timeWindow && (
                <span className="flex items-center gap-1 font-semibold" data-node-id="b5d78be2-8739-11f1-ab84-c2e530dc194e">
                  <Clock className="w-4 h-4 text-secondary-500"  data-node-id="b5d79a24-8739-11f1-ab84-c2e530dc194e"/>
                  {timeWindow.window_start.slice(0, 5)} - {timeWindow.window_end.slice(0, 5)}
                </span>
              )}
            </div>
          </div>
          <div className={`px-3 py-1.5 rounded-full text-xs font-bold anime-badge ${inWindow ? 'bg-success/15 text-emerald-700 border border-success/30' : 'bg-ink-50 text-ink-300 border border-ink-100'}`} data-node-id="b5d78f70-8739-11f1-ab84-c2e530dc194e">
            {inWindow ? '🟢 可下单' : '⏸️ 非订餐时段'}
          </div>
        </div>
      </div>

      {!menu || !menu.published ? (
        <div className="text-center py-16 anime-card" data-node-id="b5d7a762-8739-11f1-ab84-c2e530dc194e">
          <div className="text-5xl mb-3 animate-bounce-soft" data-node-id="b5d7b0ea-8739-11f1-ab84-c2e530dc194e">📋</div>
          <p className="font-bold text-ink-400" data-node-id="b5d7b3f6-8739-11f1-ab84-c2e530dc194e">今日菜单尚未发布</p>
          <p className="text-sm text-ink-300 mt-1" data-node-id="b5d79ede-8739-11f1-ab84-c2e530dc194e">稍后再来看看吧~</p>
        </div>
      ) : availableDishes.length === 0 ? (
        <div className="text-center py-16 anime-card" data-node-id="b5d7a7ee-8739-11f1-ab84-c2e530dc194e">
          <div className="text-5xl mb-3 animate-bounce-soft" data-node-id="b5d78c78-8739-11f1-ab84-c2e530dc194e">🍽️</div>
          <p className="font-bold text-ink-400" data-node-id="b5d793f8-8739-11f1-ab84-c2e530dc194e">今日菜单暂无可用菜品</p>
        </div>
      ) : (
        <>
          {/* 分类筛选 */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 anime-scrollbar" data-node-id="b5d7b496-8739-11f1-ab84-c2e530dc194e">
            {['全部', '套餐', '单品', '饮品'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
                  filterCategory === cat
                    ? 'bg-gradient-to-br from-primary-400 to-primary-500 text-white shadow-pop'
                    : 'bg-white border-2 border-cream-300 text-ink-400 hover:border-primary-300 hover:text-primary-600'
                }`}
               data-node-id="b5d78d18-8739-11f1-ab84-c2e530dc194e">
                {cat !== '全部' && CATEGORY_ICONS[cat]}
                {cat}
              </button>
            ))}
          </div>

          {/* 菜品网格 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" data-node-id="b5d79f92-8739-11f1-ab84-c2e530dc194e">
            {filteredDishes.map((dish) => {
              const inCart = cart.find((i) => i.dish_id === dish.id);
              return (
                <div
                  key={dish.id}
                  className="anime-card anime-card-hover p-4 animate-pop relative overflow-hidden"
                 data-node-id="b5d7b1b2-8739-11f1-ab84-c2e530dc194e">
                  {/* 分类徽章 */}
                  <div className="absolute top-3 right-3" data-node-id="b5d7b518-8739-11f1-ab84-c2e530dc194e">
                    <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-bold bg-gradient-to-br ${CATEGORY_GRADIENT[dish.category]} shadow-pop`} data-node-id="b5d7a05a-8739-11f1-ab84-c2e530dc194e">
                      {CATEGORY_ICONS[dish.category]}
                      {dish.category}
                    </span>
                  </div>

                  <div className="pr-20 mb-2" data-node-id="b5d7b234-8739-11f1-ab84-c2e530dc194e">
                    <h3 className="font-bold text-ink-500 text-lg leading-tight" data-node-id="b5d7a87a-8739-11f1-ab84-c2e530dc194e">{dish.name}</h3>
                    {dish.description && (
                      <p className="text-xs text-ink-300 line-clamp-2 mt-1" data-node-id="b5d796aa-8739-11f1-ab84-c2e530dc194e">{dish.description}</p>
                    )}
                  </div>

                  <div className="flex items-end justify-between mb-3" data-node-id="b5d7b5a4-8739-11f1-ab84-c2e530dc194e">
                    <div data-node-id="b5d7a488-8739-11f1-ab84-c2e530dc194e">
                      <span className="text-2xl font-black gradient-text-primary" data-node-id="b5d7a924-8739-11f1-ab84-c2e530dc194e">¥{dish.price.toFixed(2)}</span>
                      <span className="text-xs text-ink-300 ml-1" data-node-id="b5d7acda-8739-11f1-ab84-c2e530dc194e">/ {dish.unit}</span>
                    </div>
                  </div>

                  {inCart ? (
                    <div className="flex items-center justify-between pt-3 border-t-2 border-dashed border-cream-300" data-node-id="b5d7aa00-8739-11f1-ab84-c2e530dc194e">
                      <div className="text-sm" data-node-id="b5d79aba-8739-11f1-ab84-c2e530dc194e">
                        <span className="text-ink-300" data-node-id="b5d79b6e-8739-11f1-ab84-c2e530dc194e">已选 </span>
                        <span className="font-black text-primary-600 text-lg" data-node-id="b5d7a0f0-8739-11f1-ab84-c2e530dc194e">{inCart.quantity}</span>
                      </div>
                      <div className="flex items-center gap-1.5" data-node-id="b5d7a17c-8739-11f1-ab84-c2e530dc194e">
                        <button
                          onClick={() => updateQuantity(dish.id, -1)}
                          className="w-8 h-8 rounded-full bg-cream-100 hover:bg-cream-200 flex items-center justify-center transition-all active:scale-90"
                         data-node-id="b5d7b2ca-8739-11f1-ab84-c2e530dc194e">
                          <Minus className="w-3.5 h-3.5 text-ink-400"  data-node-id="b5d7b892-8739-11f1-ab84-c2e530dc194e"/>
                        </button>
                        <button
                          onClick={() => updateQuantity(dish.id, 1)}
                          className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-500 text-white flex items-center justify-center shadow-pop transition-all active:scale-90"
                         data-node-id="b5d7b644-8739-11f1-ab84-c2e530dc194e">
                          <Plus className="w-3.5 h-3.5"  data-node-id="b5d7ad5c-8739-11f1-ab84-c2e530dc194e"/>
                        </button>
                        <button
                          onClick={() => removeFromCart(dish.id)}
                          className="w-8 h-8 rounded-full bg-error/10 hover:bg-error/20 text-error flex items-center justify-center transition-all active:scale-90"
                         data-node-id="b5d794ac-8739-11f1-ab84-c2e530dc194e">
                          <Trash2 className="w-3.5 h-3.5"  data-node-id="b5d797e0-8739-11f1-ab84-c2e530dc194e"/>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart(dish)}
                      disabled={!inWindow}
                      className="anime-btn anime-btn-secondary w-full disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ padding: '0.5rem' }}
                     data-node-id="b5d7aaaa-8739-11f1-ab84-c2e530dc194e">
                      <Plus className="w-4 h-4"  data-node-id="b5d79bf0-8739-11f1-ab84-c2e530dc194e"/>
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
        <div className="fixed bottom-16 lg:bottom-4 left-4 right-4 lg:left-auto lg:right-8 lg:max-w-md z-20 animate-pop" data-node-id="b5d7b360-8739-11f1-ab84-c2e530dc194e">
          <div className="anime-card p-3 flex items-center gap-3 border-2 border-primary-300 bg-gradient-to-br from-white to-primary-50 shadow-pop" data-node-id="b5d7a528-8739-11f1-ab84-c2e530dc194e">
            <div className="relative flex-shrink-0" data-node-id="b5d7b6d0-8739-11f1-ab84-c2e530dc194e">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center shadow-pop" data-node-id="b5d79862-8739-11f1-ab84-c2e530dc194e">
                <ShoppingCart className="w-6 h-6 text-white"  data-node-id="b5d7a5aa-8739-11f1-ab84-c2e530dc194e"/>
              </div>
              <span className="absolute -top-1 -right-1 w-6 h-6 bg-accent-500 text-white text-xs font-black rounded-full flex items-center justify-center border-2 border-white shadow-pop" data-node-id="b5d7956a-8739-11f1-ab84-c2e530dc194e">
                {cartCount}
              </span>
            </div>
            <div className="flex-1 min-w-0" data-node-id="b5d7adfc-8739-11f1-ab84-c2e530dc194e">
              <div className="text-xs text-ink-300" data-node-id="b5d79c86-8739-11f1-ab84-c2e530dc194e">共 {cartCount} 份</div>
              <div className="text-xl font-black gradient-text-primary" data-node-id="b5d7a208-8739-11f1-ab84-c2e530dc194e">¥{cartTotal.toFixed(2)}</div>
            </div>
            <button
              onClick={() => setConfirmOpen(true)}
              disabled={!inWindow}
              className="anime-btn anime-btn-primary disabled:opacity-50"
              title={!inWindow ? `订餐时段为 ${timeWindow?.window_start?.slice(0, 5)} - ${timeWindow?.window_end?.slice(0, 5)}` : ''}
             data-node-id="b5d7aeb0-8739-11f1-ab84-c2e530dc194e">
              <Sparkles className="w-4 h-4"  data-node-id="b5d79d08-8739-11f1-ab84-c2e530dc194e"/>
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
       data-node-id="b5d7b770-8739-11f1-ab84-c2e530dc194e"/>

      {submitError && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-error text-white rounded-2xl shadow-pop text-sm font-semibold flex items-center gap-2 z-30 animate-pop" data-node-id="b5d7b7fc-8739-11f1-ab84-c2e530dc194e">
          <span data-node-id="b5d7961e-8739-11f1-ab84-c2e530dc194e">⚠️</span>
          {submitError}
          <button onClick={() => setSubmitError('')} className="ml-2 hover:opacity-70" data-node-id="b5d7a2b2-8739-11f1-ab84-c2e530dc194e">×</button>
        </div>
      )}
    </div>
  );
}
