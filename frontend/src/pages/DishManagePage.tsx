import { useEffect, useState } from 'react';
import { listDishes, createDish, updateDish, deleteDish } from '../lib/api';
import type { Dish } from '../types';
import { Plus, Edit2, Trash2, X, ChefHat, Search } from 'lucide-react';

const CATEGORIES: Array<Dish['category']> = ['套餐', '单品', '饮品'];

export default function DishManagePage() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Dish | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<string>('全部');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await listDishes();
      setDishes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (dish: Partial<Dish>) => {
    setError('');
    try {
      if (isNew) {
        await createDish({
          name: dish.name!,
          price: dish.price!,
          unit: dish.unit || '份',
          description: dish.description || null,
          image_url: dish.image_url || null,
          category: dish.category || '单品',
          status: '启用',
        } as Omit<Dish, 'id' | 'created_at'>);
      } else if (editing) {
        await updateDish(editing.id, dish);
      }
      setEditing(null);
      setIsNew(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : '保存失败');
    }
  };

  const handleDelete = async (dish: Dish) => {
    if (!confirm(`确定删除菜品"${dish.name}"吗？如已被历史订单引用将仅可禁用。`)) return;
    try {
      await deleteDish(dish.id);
      await load();
    } catch (e) {
      // 尝试降级为禁用
      const msg = e instanceof Error ? e.message : '';
      if (msg.includes('引用') || msg.includes('foreign key')) {
        if (confirm('该菜品已被历史订单引用，是否改为禁用？')) {
          await updateDish(dish.id, { status: '禁用' });
          await load();
        }
      } else {
        alert(msg || '删除失败');
      }
    }
  };

  const handleToggleStatus = async (dish: Dish) => {
    await updateDish(dish.id, { status: dish.status === '启用' ? '禁用' : '启用' });
    await load();
  };

  const filtered = dishes.filter((d) => {
    if (filterCat !== '全部' && d.category !== filterCat) return false;
    if (search && !d.name.includes(search) && !(d.description || '').includes(search)) return false;
    return true;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1 flex items-center gap-2">
            <ChefHat className="w-6 h-6 text-blue-600" />
            菜品管理
          </h1>
          <p className="text-sm text-gray-500">管理菜品库中的所有菜品</p>
        </div>
        <button
          onClick={() => { setIsNew(true); setEditing({ name: '', price: 0, unit: '份', description: '', image_url: '', category: '单品', status: '启用' } as unknown as Dish); }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          新增菜品
        </button>
      </div>

      {/* 筛选 */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索菜品名称..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white"
        >
          <option value="全部">全部分类</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <ChefHat className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">暂无菜品</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((dish) => (
            <div key={dish.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-semibold text-gray-900">{dish.name}</h3>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  dish.status === '启用' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {dish.status}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-2 text-xs text-gray-500">
                <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded">{dish.category}</span>
                <span>¥{dish.price.toFixed(2)} / {dish.unit}</span>
              </div>
              {dish.description && (
                <p className="text-xs text-gray-500 mb-3 line-clamp-2">{dish.description}</p>
              )}
              <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                <button
                  onClick={() => { setIsNew(false); setEditing(dish); }}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-xs font-medium text-blue-600 hover:bg-blue-50"
                >
                  <Edit2 className="w-3.5 h-3.5" /> 编辑
                </button>
                <button
                  onClick={() => handleToggleStatus(dish)}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-xs font-medium text-orange-600 hover:bg-orange-50"
                >
                  {dish.status === '启用' ? '禁用' : '启用'}
                </button>
                <button
                  onClick={() => handleDelete(dish)}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" /> 删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 编辑/新增弹窗 */}
      {editing && (
        <DishFormModal
          dish={editing}
          isNew={isNew}
          error={error}
          onClose={() => { setEditing(null); setIsNew(false); setError(''); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

function DishFormModal({ dish, isNew, error, onClose, onSave }: {
  dish: Dish;
  isNew: boolean;
  error: string;
  onClose: () => void;
  onSave: (d: Partial<Dish>) => void;
}) {
  const [form, setForm] = useState(dish);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" role="dialog" aria-modal="true">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{isNew ? '新增菜品' : '编辑菜品'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-gray-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {error && (
            <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">名称</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">单价（元）</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                min="0"
                step="0.01"
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">单位</label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as Dish['category'] })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
            <textarea
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">图片 URL（可选）</label>
            <input
              type="url"
              value={form.image_url || ''}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              placeholder="https://..."
            />
          </div>

          {!isNew && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Dish['status'] })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              >
                <option value="启用">启用</option>
                <option value="禁用">禁用</option>
              </select>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">
            取消
          </button>
          <button
            onClick={() => onSave(form)}
            disabled={!form.name || form.price < 0}
            className="flex-1 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
