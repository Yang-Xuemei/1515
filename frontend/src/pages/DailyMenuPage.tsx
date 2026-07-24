import { useEffect, useState } from 'react';
import { getDailyMenu, publishDailyMenu, addDishToMenu, removeDishFromMenu, listDishes } from '../lib/api';
import type { DailyMenu, Dish } from '../types';
import { CalendarDays, Plus, X, Check, Trash2, AlertCircle, Sparkles, Package } from 'lucide-react';

const CATEGORY_GRADIENT: Record<string, string> = {
  '套餐': 'from-primary-400 to-primary-500',
  '单品': 'from-secondary-400 to-secondary-500',
  '饮品': 'from-accent-400 to-accent-500',
};

export default function DailyMenuPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [menu, setMenu] = useState<DailyMenu | null>(null);
  const [allDishes, setAllDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [m, dishes] = await Promise.all([getDailyMenu(date), listDishes('启用')]);
      setMenu(m);
      setAllDishes(dishes);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [date]);

  const handlePublish = async () => {
    setError('');
    setSuccess('');
    try {
      await publishDailyMenu(date);
      setSuccess('菜单已发布 ✨');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : '发布失败');
    }
  };

  const handleAdd = async (dishId: string) => {
    setError('');
    if (!menu) {
      try {
        await publishDailyMenu(date);
        await load();
      } catch (e) {
        setError(e instanceof Error ? e.message : '创建菜单失败');
        return;
      }
    }
    const currentMenu = await getDailyMenu(date);
    if (!currentMenu) return;
    try {
      await addDishToMenu(currentMenu.id, dishId);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : '添加失败');
    }
  };

  const handleRemove = async (itemId: string) => {
    setError('');
    try {
      await removeDishFromMenu(itemId);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败');
    }
  };

  const currentDishIds = new Set((menu?.daily_menu_items || []).map((mi) => mi.dish_id));
  const availableToAdd = allDishes.filter((d) => !currentDishIds.has(d.id));

  return (
    <div data-node-id="8b77ba30-8738-11f1-8c0f-c2e530dc194e">
      <div className="mb-6" data-node-id="8b77a0e0-8738-11f1-8c0f-c2e530dc194e">
        <h1 className="text-2xl font-black gradient-text-primary mb-1 flex items-center gap-2" data-node-id="8b77bac6-8738-11f1-8c0f-c2e530dc194e">
          <CalendarDays className="w-6 h-6 text-primary-500"  data-node-id="8b77a9a0-8738-11f1-8c0f-c2e530dc194e"/>
          每日菜单发布
        </h1>
        <p className="text-sm text-ink-300" data-node-id="8b77bf8a-8738-11f1-8c0f-c2e530dc194e">为指定日期发布订餐菜单 ✨</p>
      </div>

      {/* 日期选择卡片 */}
      <div className="anime-card p-5 mb-4 bg-gradient-to-br from-primary-50 via-cream-50 to-accent-50" data-node-id="8b77b36e-8738-11f1-8c0f-c2e530dc194e">
        <div className="flex items-center gap-3 flex-wrap" data-node-id="8b77b652-8738-11f1-8c0f-c2e530dc194e">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center shadow-pop" data-node-id="8b7795be-8738-11f1-8c0f-c2e530dc194e">
            <CalendarDays className="w-5 h-5 text-white"  data-node-id="8b77c552-8738-11f1-8c0f-c2e530dc194e"/>
          </div>
          <label className="text-sm font-bold text-ink-500" data-node-id="8b779bc2-8738-11f1-8c0f-c2e530dc194e">选择日期：</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="anime-input w-auto"
           data-node-id="8b779c76-8738-11f1-8c0f-c2e530dc194e"/>
          {menu?.published ? (
            <span className="anime-badge bg-success/15 text-emerald-700 border border-success/30" data-node-id="8b77bb66-8738-11f1-8c0f-c2e530dc194e">
              <Check className="w-3.5 h-3.5"  data-node-id="8b77a162-8738-11f1-8c0f-c2e530dc194e"/> 已发布
            </span>
          ) : (
            <button onClick={handlePublish} className="anime-btn anime-btn-primary" data-node-id="8b77bbf2-8738-11f1-8c0f-c2e530dc194e">
              <Sparkles className="w-4 h-4"  data-node-id="8b77a1da-8738-11f1-8c0f-c2e530dc194e"/> 发布菜单
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-error/10 border border-error/30 text-sm text-error font-semibold flex items-center gap-2" data-node-id="8b7797a8-8738-11f1-8c0f-c2e530dc194e">
          <AlertCircle className="w-4 h-4"  data-node-id="8b7796ea-8738-11f1-8c0f-c2e530dc194e"/> {error}
        </div>
      )}
      {success && (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-success/15 border border-success/30 text-sm text-emerald-700 font-semibold flex items-center gap-2" data-node-id="8b7798ca-8738-11f1-8c0f-c2e530dc194e">
          <Check className="w-4 h-4"  data-node-id="8b77bc74-8738-11f1-8c0f-c2e530dc194e"/> {success}
        </div>
      )}

      {loading ? (
        <div className="text-center py-20" data-node-id="8b77aa54-8738-11f1-8c0f-c2e530dc194e">
          <div className="relative w-16 h-16 mx-auto mb-4" data-node-id="8b779d0c-8738-11f1-8c0f-c2e530dc194e">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-300 to-accent-300 opacity-30 animate-pulse"  data-node-id="8b77aec8-8738-11f1-8c0f-c2e530dc194e"/>
            <div className="absolute inset-0 flex items-center justify-center text-3xl animate-bounce-soft" data-node-id="8b77b404-8738-11f1-8c0f-c2e530dc194e">📅</div>
          </div>
        </div>
      ) : (
        <div className="anime-card overflow-hidden" data-node-id="8b77bd46-8738-11f1-8c0f-c2e530dc194e">
          <div className="px-4 py-3 border-b-2 border-dashed border-cream-300 flex items-center justify-between bg-gradient-to-r from-cream-50 to-white" data-node-id="8b77997e-8738-11f1-8c0f-c2e530dc194e">
            <h2 className="font-bold text-ink-500 flex items-center gap-2" data-node-id="8b77bdf0-8738-11f1-8c0f-c2e530dc194e">
              <Package className="w-5 h-5 text-primary-500"  data-node-id="8b77be7c-8738-11f1-8c0f-c2e530dc194e"/>
              当日菜品
              <span className="anime-badge bg-primary-100 text-primary-700 border border-primary-300" data-node-id="8b779d98-8738-11f1-8c0f-c2e530dc194e">
                {menu?.daily_menu_items?.length || 0}
              </span>
            </h2>
            <button
              onClick={() => setShowAdd(true)}
              className="anime-btn anime-btn-secondary"
              style={{ padding: '0.375rem 0.75rem', fontSize: '0.8125rem' }}
             data-node-id="8b77c048-8738-11f1-8c0f-c2e530dc194e">
              <Plus className="w-4 h-4"  data-node-id="8b77af5e-8738-11f1-8c0f-c2e530dc194e"/> 添加菜品
            </button>
          </div>

          {!menu || !menu.daily_menu_items || menu.daily_menu_items.length === 0 ? (
            <div className="text-center py-12" data-node-id="8b77b012-8738-11f1-8c0f-c2e530dc194e">
              <div className="text-5xl mb-3 animate-bounce-soft" data-node-id="8b77a270-8738-11f1-8c0f-c2e530dc194e">🍽️</div>
              <p className="font-semibold text-ink-400" data-node-id="8b77a554-8738-11f1-8c0f-c2e530dc194e">尚未添加任何菜品</p>
              <p className="text-sm text-ink-300 mt-1" data-node-id="8b77c0fc-8738-11f1-8c0f-c2e530dc194e">点击"添加菜品"开始</p>
            </div>
          ) : (
            <div className="divide-y divide-cream-200" data-node-id="8b779a1e-8738-11f1-8c0f-c2e530dc194e">
              {menu.daily_menu_items.map((mi, idx) => {
                const dish = mi.dishes;
                if (!dish) return null;
                return (
                  <div
                    key={mi.id}
                    className="px-4 py-3 flex items-center justify-between hover:bg-cream-50 transition-colors animate-pop"
                    style={{ animationDelay: `${idx * 30}ms`, animationFillMode: 'both' }}
                   data-node-id="8b77b0c6-8738-11f1-8c0f-c2e530dc194e">
                    <div className="flex items-center gap-3 flex-1 min-w-0" data-node-id="8b77b184-8738-11f1-8c0f-c2e530dc194e">
                      <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${CATEGORY_GRADIENT[dish.category]} flex items-center justify-center shadow-pop`} data-node-id="8b77c4c6-8738-11f1-8c0f-c2e530dc194e">
                        <span className="text-white text-lg font-black" data-node-id="8b77b5b2-8738-11f1-8c0f-c2e530dc194e">{dish.name[0]}</span>
                      </div>
                      <div className="flex-1 min-w-0" data-node-id="8b77c19c-8738-11f1-8c0f-c2e530dc194e">
                        <div className="flex items-center gap-2" data-node-id="8b779ab4-8738-11f1-8c0f-c2e530dc194e">
                          <span className="font-bold text-ink-500 truncate" data-node-id="8b77a2f2-8738-11f1-8c0f-c2e530dc194e">{dish.name}</span>
                          <span className="anime-badge bg-cream-100 text-ink-400 border border-cream-300 text-[10px]" data-node-id="8b77a5e0-8738-11f1-8c0f-c2e530dc194e">{dish.category}</span>
                        </div>
                        <div className="text-xs text-ink-300 mt-0.5" data-node-id="8b779e24-8738-11f1-8c0f-c2e530dc194e">¥{dish.price.toFixed(2)} / {dish.unit}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemove(mi.id)}
                      className="p-2 rounded-xl text-error bg-error/10 hover:bg-error/20 transition-all active:scale-90"
                      title="移除"
                     data-node-id="8b77c23c-8738-11f1-8c0f-c2e530dc194e">
                      <Trash2 className="w-4 h-4"  data-node-id="8b77a86a-8738-11f1-8c0f-c2e530dc194e"/>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 添加菜品弹窗 */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-500/30 backdrop-blur-sm animate-pop" role="dialog" aria-modal="true" data-node-id="8b77b2ba-8738-11f1-8c0f-c2e530dc194e">
          <div className="bg-cream-50 rounded-3xl shadow-xl max-w-md w-full max-h-[80vh] flex flex-col border-2 border-cream-300 overflow-hidden" data-node-id="8b77a91e-8738-11f1-8c0f-c2e530dc194e">
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-br from-primary-400 to-accent-400 text-white" data-node-id="8b77a37e-8738-11f1-8c0f-c2e530dc194e">
              <div className="flex items-center gap-2" data-node-id="8b779b40-8738-11f1-8c0f-c2e530dc194e">
                <div className="w-9 h-9 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center" data-node-id="8b77a40a-8738-11f1-8c0f-c2e530dc194e">
                  <Plus className="w-5 h-5"  data-node-id="8b779ea6-8738-11f1-8c0f-c2e530dc194e"/>
                </div>
                <h2 className="text-lg font-bold" data-node-id="8b77c2d2-8738-11f1-8c0f-c2e530dc194e">添加菜品到菜单</h2>
              </div>
              <button onClick={() => setShowAdd(false)} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center" data-node-id="8b779f32-8738-11f1-8c0f-c2e530dc194e">
                <X className="w-4 h-4"  data-node-id="8b77b486-8738-11f1-8c0f-c2e530dc194e"/>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3 anime-scrollbar" data-node-id="8b77a68a-8738-11f1-8c0f-c2e530dc194e">
              {availableToAdd.length === 0 ? (
                <div className="text-center py-12" data-node-id="8b77b81e-8738-11f1-8c0f-c2e530dc194e">
                  <div className="text-5xl mb-3 animate-bounce-soft" data-node-id="8b77c5de-8738-11f1-8c0f-c2e530dc194e">🎉</div>
                  <p className="font-semibold text-ink-400" data-node-id="8b77c372-8738-11f1-8c0f-c2e530dc194e">所有可用菜品都已添加</p>
                </div>
              ) : (
                <div className="space-y-2" data-node-id="8b77a4be-8738-11f1-8c0f-c2e530dc194e">
                  {availableToAdd.map((dish) => (
                    <div key={dish.id} className="flex items-center justify-between p-3 rounded-2xl bg-white border-2 border-cream-300 hover:border-primary-300 transition-colors" data-node-id="8b77b6f2-8738-11f1-8c0f-c2e530dc194e">
                      <div className="flex-1 min-w-0" data-node-id="8b77b51c-8738-11f1-8c0f-c2e530dc194e">
                        <div className="flex items-center gap-2" data-node-id="8b77b788-8738-11f1-8c0f-c2e530dc194e">
                          <span className="font-bold text-ink-500" data-node-id="8b779fbe-8738-11f1-8c0f-c2e530dc194e">{dish.name}</span>
                          <span className={`anime-badge bg-gradient-to-br ${CATEGORY_GRADIENT[dish.category]} text-white text-[10px]`} data-node-id="8b77a734-8738-11f1-8c0f-c2e530dc194e">{dish.category}</span>
                        </div>
                        <div className="text-xs text-ink-300" data-node-id="8b77a7de-8738-11f1-8c0f-c2e530dc194e">¥{dish.price.toFixed(2)} / {dish.unit}</div>
                      </div>
                      <button
                        onClick={() => handleAdd(dish.id)}
                        className="anime-btn anime-btn-primary"
                        style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}
                       data-node-id="8b77a054-8738-11f1-8c0f-c2e530dc194e">
                        <Plus className="w-3.5 h-3.5"  data-node-id="8b77c426-8738-11f1-8c0f-c2e530dc194e"/> 添加
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
