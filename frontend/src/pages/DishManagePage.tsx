import { useEffect, useState } from 'react';
import { listDishes, createDish, updateDish, deleteDish } from '../lib/api';
import type { Dish } from '../types';
import { Plus, Edit2, Trash2, X, ChefHat, Search, Sparkles } from 'lucide-react';

const CATEGORIES: Array<Dish['category']> = ['套餐', '单品', '饮品'];

const CATEGORY_GRADIENT: Record<string, string> = {
  '套餐': 'from-primary-400 to-primary-500',
  '单品': 'from-secondary-400 to-secondary-500',
  '饮品': 'from-accent-400 to-accent-500',
};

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
    <div data-node-id="b5d45b52-8739-11f1-ab84-c2e530dc194e">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3" data-node-id="b5d46d9a-8739-11f1-ab84-c2e530dc194e">
        <div data-node-id="b5d45c9c-8739-11f1-ab84-c2e530dc194e">
          <h1 className="text-2xl font-black gradient-text-primary mb-1 flex items-center gap-2" data-node-id="b5d46750-8739-11f1-ab84-c2e530dc194e">
            <ChefHat className="w-6 h-6 text-primary-500"  data-node-id="b5d45d50-8739-11f1-ab84-c2e530dc194e"/>
            菜品管理
          </h1>
          <p className="text-sm text-ink-300" data-node-id="b5d46af2-8739-11f1-ab84-c2e530dc194e">管理菜品库中的所有菜品 ✨</p>
        </div>
        <button
          onClick={() => { setIsNew(true); setEditing({ name: '', price: 0, unit: '份', description: '', image_url: '', category: '单品', status: '启用' } as unknown as Dish); }}
          className="anime-btn anime-btn-primary"
         data-node-id="b5d460d4-8739-11f1-ab84-c2e530dc194e">
          <Plus className="w-4 h-4"  data-node-id="b5d467d2-8739-11f1-ab84-c2e530dc194e"/>
          新增菜品
        </button>
      </div>

      {/* 筛选 */}
      <div className="flex gap-2 mb-4 flex-wrap" data-node-id="b5d472ae-8739-11f1-ab84-c2e530dc194e">
        <div className="relative flex-1 min-w-[200px]" data-node-id="b5d45e04-8739-11f1-ab84-c2e530dc194e">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-primary-50 flex items-center justify-center" data-node-id="b5d463e0-8739-11f1-ab84-c2e530dc194e">
            <Search className="w-3.5 h-3.5 text-primary-500"  data-node-id="b5d47330-8739-11f1-ab84-c2e530dc194e"/>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索菜品名称..."
            className="anime-input pl-12"
           data-node-id="b5d46610-8739-11f1-ab84-c2e530dc194e"/>
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="anime-input w-auto"
         data-node-id="b5d4617e-8739-11f1-ab84-c2e530dc194e">
          <option value="全部" data-node-id="b5d468b8-8739-11f1-ab84-c2e530dc194e">全部分类</option>
          {CATEGORIES.map((c) => <option key={c} value={c} data-node-id="b5d45e9a-8739-11f1-ab84-c2e530dc194e">{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-20" data-node-id="b5d45f26-8739-11f1-ab84-c2e530dc194e">
          <div className="relative w-16 h-16 mx-auto mb-4" data-node-id="b5d473da-8739-11f1-ab84-c2e530dc194e">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-300 to-accent-300 opacity-30 animate-pulse"  data-node-id="b5d46e26-8739-11f1-ab84-c2e530dc194e"/>
            <div className="absolute inset-0 flex items-center justify-center text-3xl animate-bounce-soft" data-node-id="b5d4748e-8739-11f1-ab84-c2e530dc194e">🍳</div>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 anime-card" data-node-id="b5d46ebc-8739-11f1-ab84-c2e530dc194e">
          <div className="text-5xl mb-3 animate-bounce-soft" data-node-id="b5d45fb2-8739-11f1-ab84-c2e530dc194e">👨‍🍳</div>
          <p className="font-bold text-ink-400" data-node-id="b5d4620a-8739-11f1-ab84-c2e530dc194e">暂无菜品</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" data-node-id="b5d4709c-8739-11f1-ab84-c2e530dc194e">
          {filtered.map((dish, idx) => (
            <div
              key={dish.id}
              className="anime-card anime-card-hover p-4 animate-pop relative overflow-hidden"
              style={{ animationDelay: `${idx * 40}ms`, animationFillMode: 'both' }}
             data-node-id="b5d47182-8739-11f1-ab84-c2e530dc194e">
              {/* 分类彩带 */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${CATEGORY_GRADIENT[dish.category]}`}  data-node-id="b5d47510-8739-11f1-ab84-c2e530dc194e"/>

              <div className="flex items-start justify-between gap-2 mb-2 mt-1" data-node-id="b5d46bd8-8739-11f1-ab84-c2e530dc194e">
                <h3 className="font-bold text-ink-500 text-lg" data-node-id="b5d47218-8739-11f1-ab84-c2e530dc194e">{dish.name}</h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  dish.status === '启用' ? 'bg-success/15 text-emerald-700 border border-success/30' : 'bg-ink-50 text-ink-300 border border-ink-100'
                } anime-badge`} data-node-id="b5d475b0-8739-11f1-ab84-c2e530dc194e">
                  {dish.status === '启用' ? '✓' : '⏸'} {dish.status}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-2 text-xs" data-node-id="b5d4646c-8739-11f1-ab84-c2e530dc194e">
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold bg-gradient-to-br ${CATEGORY_GRADIENT[dish.category]} text-white`} data-node-id="b5d46958-8739-11f1-ab84-c2e530dc194e">
                  {dish.category}
                </span>
                <span className="text-ink-300" data-node-id="b5d46c64-8739-11f1-ab84-c2e530dc194e">¥{dish.price.toFixed(2)} / {dish.unit}</span>
              </div>
              {dish.description && (
                <p className="text-xs text-ink-300 mb-3 line-clamp-2" data-node-id="b5d464ee-8739-11f1-ab84-c2e530dc194e">{dish.description}</p>
              )}
              <div className="flex items-center gap-1 pt-2 border-t-2 border-dashed border-cream-300" data-node-id="b5d4634a-8739-11f1-ab84-c2e530dc194e">
                <button
                  onClick={() => { setIsNew(false); setEditing(dish); }}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold text-primary-600 bg-primary-50 hover:bg-primary-100 transition-colors"
                 data-node-id="b5d469ee-8739-11f1-ab84-c2e530dc194e">
                  <Edit2 className="w-3.5 h-3.5"  data-node-id="b5d4603e-8739-11f1-ab84-c2e530dc194e"/> 编辑
                </button>
                <button
                  onClick={() => handleToggleStatus(dish)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold text-accent-500 bg-accent-50 hover:bg-accent-100 transition-colors"
                 data-node-id="b5d46cfa-8739-11f1-ab84-c2e530dc194e">
                  {dish.status === '启用' ? '⏸ 禁用' : '▶ 启用'}
                </button>
                <button
                  onClick={() => handleDelete(dish)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold text-error bg-error/10 hover:bg-error/20 transition-colors"
                 data-node-id="b5d466c4-8739-11f1-ab84-c2e530dc194e">
                  <Trash2 className="w-3.5 h-3.5"  data-node-id="b5d46a66-8739-11f1-ab84-c2e530dc194e"/> 删除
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
         data-node-id="b5d46584-8739-11f1-ab84-c2e530dc194e"/>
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-500/30 backdrop-blur-sm animate-pop" role="dialog" aria-modal="true" data-node-id="b5d48eb0-8739-11f1-ab84-c2e530dc194e">
      <div className="bg-cream-50 rounded-3xl shadow-pop max-w-md w-full max-h-[90vh] flex flex-col border-2 border-cream-300 overflow-hidden" data-node-id="b5d48a96-8739-11f1-ab84-c2e530dc194e">
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-br from-primary-400 to-accent-400 text-white" data-node-id="b5d487a8-8739-11f1-ab84-c2e530dc194e">
          <div className="flex items-center gap-2" data-node-id="b5d493ba-8739-11f1-ab84-c2e530dc194e">
            <div className="w-9 h-9 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center" data-node-id="b5d48f32-8739-11f1-ab84-c2e530dc194e">
              <Sparkles className="w-5 h-5"  data-node-id="b5d48dfc-8739-11f1-ab84-c2e530dc194e"/>
            </div>
            <h2 className="text-lg font-bold" data-node-id="b5d491ee-8739-11f1-ab84-c2e530dc194e">{isNew ? '新增菜品' : '编辑菜品'}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center" data-node-id="b5d49752-8739-11f1-ab84-c2e530dc194e">
            <X className="w-4 h-4"  data-node-id="b5d49afe-8739-11f1-ab84-c2e530dc194e"/>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 anime-scrollbar" data-node-id="b5d48b54-8739-11f1-ab84-c2e530dc194e">
          {error && (
            <div className="px-3 py-2 rounded-2xl bg-error/10 border border-error/30 text-sm text-error font-semibold" data-node-id="b5d4946e-8739-11f1-ab84-c2e530dc194e">⚠️ {error}</div>
          )}

          <div data-node-id="b5d484d8-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1" data-node-id="b5d4882a-8739-11f1-ab84-c2e530dc194e">名称</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="anime-input" required  data-node-id="b5d48bea-8739-11f1-ab84-c2e530dc194e"/>
          </div>

          <div className="grid grid-cols-2 gap-3" data-node-id="b5d49522-8739-11f1-ab84-c2e530dc194e">
            <div data-node-id="b5d48212-8739-11f1-ab84-c2e530dc194e">
              <label className="block text-sm font-bold text-ink-500 mb-1" data-node-id="b5d48fc8-8739-11f1-ab84-c2e530dc194e">单价（元）</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} min="0" step="0.01" className="anime-input" required  data-node-id="b5d4928e-8739-11f1-ab84-c2e530dc194e"/>
            </div>
            <div data-node-id="b5d48578-8739-11f1-ab84-c2e530dc194e">
              <label className="block text-sm font-bold text-ink-500 mb-1" data-node-id="b5d488ac-8739-11f1-ab84-c2e530dc194e">单位</label>
              <input type="text" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="anime-input" required  data-node-id="b5d48c8a-8739-11f1-ab84-c2e530dc194e"/>
            </div>
          </div>

          <div data-node-id="b5d49824-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1" data-node-id="b5d482da-8739-11f1-ab84-c2e530dc194e">分类</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Dish['category'] })} className="anime-input bg-white" data-node-id="b5d48604-8739-11f1-ab84-c2e530dc194e">
              {CATEGORIES.map((c) => <option key={c} value={c} data-node-id="b5d4905e-8739-11f1-ab84-c2e530dc194e">{c}</option>)}
            </select>
          </div>

          <div data-node-id="b5d48938-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1" data-node-id="b5d495ae-8739-11f1-ab84-c2e530dc194e">描述</label>
            <textarea value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="anime-input resize-none"  data-node-id="b5d498ba-8739-11f1-ab84-c2e530dc194e"/>
          </div>

          <div data-node-id="b5d48d48-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1" data-node-id="b5d490e0-8739-11f1-ab84-c2e530dc194e">图片 URL（可选）</label>
            <input type="url" value={form.image_url || ''} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="anime-input" placeholder="https://..."  data-node-id="b5d49324-8739-11f1-ab84-c2e530dc194e"/>
          </div>

          {!isNew && (
            <div data-node-id="b5d4916c-8739-11f1-ab84-c2e530dc194e">
              <label className="block text-sm font-bold text-ink-500 mb-1" data-node-id="b5d4963a-8739-11f1-ab84-c2e530dc194e">状态</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Dish['status'] })} className="anime-input bg-white" data-node-id="b5d49982-8739-11f1-ab84-c2e530dc194e">
                <option value="启用" data-node-id="b5d4837a-8739-11f1-ab84-c2e530dc194e">启用</option>
                <option value="禁用" data-node-id="b5d48690-8739-11f1-ab84-c2e530dc194e">禁用</option>
              </select>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t-2 border-dashed border-cream-300 bg-white flex gap-3" data-node-id="b5d49a72-8739-11f1-ab84-c2e530dc194e">
          <button onClick={onClose} className="flex-1 anime-btn anime-btn-secondary" data-node-id="b5d48406-8739-11f1-ab84-c2e530dc194e">取消</button>
          <button onClick={() => onSave(form)} disabled={!form.name || form.price < 0} className="flex-1 anime-btn anime-btn-primary" data-node-id="b5d4871c-8739-11f1-ab84-c2e530dc194e">保存</button>
        </div>
      </div>
    </div>
  );
}
