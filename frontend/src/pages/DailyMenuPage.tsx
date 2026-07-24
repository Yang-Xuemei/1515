import { useEffect, useState } from 'react';
import { getDailyMenu, publishDailyMenu, addDishToMenu, removeDishFromMenu, listDishes } from '../lib/api';
import type { DailyMenu, Dish } from '../types';
import { CalendarDays, Plus, X, Check, Trash2, AlertCircle } from 'lucide-react';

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
      setSuccess('菜单已发布');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : '发布失败');
    }
  };

  const handleAdd = async (dishId: string) => {
    setError('');
    if (!menu) {
      // 先创建菜单
      try {
        await publishDailyMenu(date);
        await load();
      } catch (e) {
        setError(e instanceof Error ? e.message : '创建菜单失败');
        return;
      }
    }
    // 重新加载获取最新 menu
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
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1 flex items-center gap-2">
          <CalendarDays className="w-6 h-6 text-blue-600" />
          每日菜单发布
        </h1>
        <p className="text-sm text-gray-500">为指定日期发布订餐菜单</p>
      </div>

      {/* 日期选择 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <label className="text-sm font-medium text-gray-700">选择日期：</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
          />
          {menu?.published ? (
            <span className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm font-medium">
              <Check className="w-4 h-4" />
              已发布
            </span>
          ) : (
            <button
              onClick={handlePublish}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              发布菜单
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}
      {success && (
        <div className="mb-4 px-4 py-3 rounded-lg bg-green-50 border border-green-200 text-sm text-green-700 flex items-center gap-2">
          <Check className="w-4 h-4" /> {success}
        </div>
      )}

      {loading ? (
        <div className="text-center py-20">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : (
        <>
          {/* 当前菜单 */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden mb-4">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">
                当日菜品 ({menu?.daily_menu_items?.length || 0})
              </h2>
              <button
                onClick={() => setShowAdd(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100"
              >
                <Plus className="w-4 h-4" /> 添加菜品
              </button>
            </div>

            {!menu || !menu.daily_menu_items || menu.daily_menu_items.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-sm">
                尚未添加任何菜品，点击"添加菜品"开始
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {menu.daily_menu_items.map((mi) => {
                  const dish = mi.dishes;
                  if (!dish) return null;
                  return (
                    <div key={mi.id} className="px-4 py-3 flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{dish.name}</span>
                          <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">{dish.category}</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          ¥{dish.price.toFixed(2)} / {dish.unit}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemove(mi.id)}
                        className="p-2 rounded-md text-red-600 hover:bg-red-50"
                        title="移除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* 添加菜品弹窗 */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">添加菜品到菜单</h2>
              <button onClick={() => setShowAdd(false)} className="p-1.5 rounded-md hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3">
              {availableToAdd.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-sm">
                  所有可用菜品都已添加
                </div>
              ) : (
                <div className="space-y-2">
                  {availableToAdd.map((dish) => (
                    <div key={dish.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{dish.name}</span>
                          <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">{dish.category}</span>
                        </div>
                        <div className="text-xs text-gray-500">¥{dish.price.toFixed(2)} / {dish.unit}</div>
                      </div>
                      <button
                        onClick={() => handleAdd(dish.id)}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
                      >
                        添加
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
