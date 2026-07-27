import { useEffect, useState } from 'react';
import { adminListOrders, adminUpdateOrderStatus, getOrderById } from '../lib/api';
import type { Order, OrderStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { exportOrdersCSV, exportOrdersPDF } from '../lib/export-utils';
import { Download, Filter, FileText, X, Sparkles, ClipboardList } from 'lucide-react';

const STATUS_OPTIONS = ['全部', '已提交', '已确认', '已完成', '已取消'];

export default function OrderManagePage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().slice(0, 10));
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminListOrders({
        date: dateFilter || undefined,
        department: deptFilter || undefined,
        status: statusFilter === '全部' ? undefined : statusFilter,
      });
      setOrders(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [dateFilter, deptFilter, statusFilter]);

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    setError('');
    try {
      await adminUpdateOrderStatus(orderId, newStatus);
      await load();
      if (selectedOrder?.id === orderId) {
        const updated = await getOrderById(orderId);
        setSelectedOrder(updated);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '状态更新失败');
    }
  };

  const handleExportCSV = () => exportOrdersCSV(orders, `订单明细_${dateFilter}.csv`);
  const handleExportPDF = () => exportOrdersPDF(orders, `订单明细_${dateFilter}.pdf`);

  const viewOrder = async (orderId: string) => {
    try {
      const order = await getOrderById(orderId);
      setSelectedOrder(order);
    } catch (e) {
      console.error(e);
    }
  };

  const getNextStatus = (current: OrderStatus): OrderStatus[] => {
    switch (current) {
      case '已提交': return ['已确认', '已取消'];
      case '已确认': return ['已完成', '已取消'];
      default: return [];
    }
  };

  return (
    <div data-node-id="b5dabcfe-8739-11f1-ab84-c2e530dc194e">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3" data-node-id="b5dac9ec-8739-11f1-ab84-c2e530dc194e">
        <div data-node-id="b5dae544-8739-11f1-ab84-c2e530dc194e">
          <h1 className="text-2xl font-black gradient-text-primary mb-1 flex items-center gap-2" data-node-id="b5dab272-8739-11f1-ab84-c2e530dc194e">
            <ClipboardList className="w-6 h-6 text-primary-500"  data-node-id="b5dab3a8-8739-11f1-ab84-c2e530dc194e"/>
            订单管理
          </h1>
          <p className="text-sm text-ink-300" data-node-id="b5dab542-8739-11f1-ab84-c2e530dc194e">查看和管理所有用户订单 ✨</p>
        </div>
        <div className="flex gap-2" data-node-id="b5dae6d4-8739-11f1-ab84-c2e530dc194e">
          <button onClick={handleExportCSV} className="anime-btn anime-btn-secondary" style={{ padding: '0.5rem 0.875rem', fontSize: '0.875rem' }} data-node-id="b5dad50e-8739-11f1-ab84-c2e530dc194e">
            <FileText className="w-4 h-4"  data-node-id="b5daca6e-8739-11f1-ab84-c2e530dc194e"/> CSV
          </button>
          <button onClick={handleExportPDF} className="anime-btn anime-btn-secondary" style={{ padding: '0.5rem 0.875rem', fontSize: '0.875rem' }} data-node-id="b5dad64e-8739-11f1-ab84-c2e530dc194e">
            <Download className="w-4 h-4"  data-node-id="b5dada36-8739-11f1-ab84-c2e530dc194e"/> PDF
          </button>
        </div>
      </div>

      {/* 筛选 */}
      <div className="anime-card p-5 mb-4 bg-gradient-to-br from-primary-50 via-cream-50 to-accent-50" data-node-id="b5dadce8-8739-11f1-ab84-c2e530dc194e">
        <div className="flex items-center gap-2 mb-3 text-sm text-ink-500" data-node-id="b5dae080-8739-11f1-ab84-c2e530dc194e">
          <Filter className="w-4 h-4 text-primary-500"  data-node-id="b5dadff4-8739-11f1-ab84-c2e530dc194e"/>
          <span className="font-bold" data-node-id="b5dae242-8739-11f1-ab84-c2e530dc194e">筛选条件</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" data-node-id="b5dae2ec-8739-11f1-ab84-c2e530dc194e">
          <div data-node-id="b5daeea4-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-xs font-bold text-ink-400 mb-1" data-node-id="b5dae7e2-8739-11f1-ab84-c2e530dc194e">日期</label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="anime-input"
             data-node-id="b5dae95e-8739-11f1-ab84-c2e530dc194e"/>
          </div>
          <div data-node-id="b5daf066-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-xs font-bold text-ink-400 mb-1" data-node-id="b5dabd94-8739-11f1-ab84-c2e530dc194e">部门</label>
            <input
              type="text"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              placeholder="全部部门"
              className="anime-input"
             data-node-id="b5dabe2a-8739-11f1-ab84-c2e530dc194e"/>
          </div>
          <div data-node-id="b5dabeb6-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-xs font-bold text-ink-400 mb-1" data-node-id="b5dac49c-8739-11f1-ab84-c2e530dc194e">状态</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="anime-input bg-white"
             data-node-id="b5dac5be-8739-11f1-ab84-c2e530dc194e">
              {STATUS_OPTIONS.map((s) => <option key={s} value={s} data-node-id="b5dadad6-8739-11f1-ab84-c2e530dc194e">{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-error/10 border border-error/30 text-sm text-error font-semibold flex items-center gap-2" data-node-id="b5dacb86-8739-11f1-ab84-c2e530dc194e">
          <span data-node-id="b5dac0f0-8739-11f1-ab84-c2e530dc194e">⚠️</span> {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-20" data-node-id="b5dae5d0-8739-11f1-ab84-c2e530dc194e">
          <div className="relative w-16 h-16 mx-auto mb-4" data-node-id="b5dabfec-8739-11f1-ab84-c2e530dc194e">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-300 to-accent-300 opacity-30 animate-pulse"  data-node-id="b5dae102-8739-11f1-ab84-c2e530dc194e"/>
            <div className="absolute inset-0 flex items-center justify-center text-3xl animate-bounce-soft" data-node-id="b5dae382-8739-11f1-ab84-c2e530dc194e">📋</div>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 anime-card" data-node-id="b5dac528-8739-11f1-ab84-c2e530dc194e">
          <div className="text-5xl mb-3 animate-bounce-soft" data-node-id="b5dadd88-8739-11f1-ab84-c2e530dc194e">📦</div>
          <p className="font-bold text-ink-400" data-node-id="b5dadec8-8739-11f1-ab84-c2e530dc194e">暂无订单</p>
        </div>
      ) : (
        <div className="anime-card overflow-hidden" data-node-id="b5dad7ca-8739-11f1-ab84-c2e530dc194e">
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto anime-scrollbar" data-node-id="b5daea08-8739-11f1-ab84-c2e530dc194e">
            <table className="w-full text-sm" data-node-id="b5dac816-8739-11f1-ab84-c2e530dc194e">
              <thead className="bg-gradient-to-r from-cream-50 to-white border-b-2 border-dashed border-cream-300" data-node-id="b5dadb6c-8739-11f1-ab84-c2e530dc194e">
                <tr data-node-id="b5dad1a8-8739-11f1-ab84-c2e530dc194e">
                  <th className="text-left px-4 py-3 font-bold text-ink-500" data-node-id="b5dae652-8739-11f1-ab84-c2e530dc194e">用户名</th>
                  <th className="text-left px-4 py-3 font-bold text-ink-500" data-node-id="b5dae760-8739-11f1-ab84-c2e530dc194e">部门</th>
                  <th className="text-left px-4 py-3 font-bold text-ink-500" data-node-id="b5dab5ce-8739-11f1-ab84-c2e530dc194e">日期</th>
                  <th className="text-left px-4 py-3 font-bold text-ink-500" data-node-id="b5dad5a4-8739-11f1-ab84-c2e530dc194e">金额</th>
                  <th className="text-left px-4 py-3 font-bold text-ink-500" data-node-id="b5dad6f8-8739-11f1-ab84-c2e530dc194e">状态</th>
                  <th className="text-left px-4 py-3 font-bold text-ink-500" data-node-id="b5dac410-8739-11f1-ab84-c2e530dc194e">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200" data-node-id="b5dadc34-8739-11f1-ab84-c2e530dc194e">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-cream-50 transition-colors" data-node-id="b5dac2d0-8739-11f1-ab84-c2e530dc194e">
                    <td className="px-4 py-3 font-bold text-ink-500" data-node-id="b5dacc4e-8739-11f1-ab84-c2e530dc194e">{o.username}</td>
                    <td className="px-4 py-3 text-ink-300" data-node-id="b5dad252-8739-11f1-ab84-c2e530dc194e">
                      <span className="anime-badge bg-cream-100 text-ink-400 border border-cream-300" data-node-id="b5daea8a-8739-11f1-ab84-c2e530dc194e">{o.department}</span>
                    </td>
                    <td className="px-4 py-3 text-ink-400" data-node-id="b5dabf42-8739-11f1-ab84-c2e530dc194e">{o.date}</td>
                    <td className="px-4 py-3 font-black gradient-text-primary" data-node-id="b5dae1ac-8739-11f1-ab84-c2e530dc194e">¥{Number(o.total_price).toFixed(2)}</td>
                    <td className="px-4 py-3" data-node-id="b5dae404-8739-11f1-ab84-c2e530dc194e"><StatusBadge status={o.status}  data-node-id="b5daeb0c-8739-11f1-ab84-c2e530dc194e"/></td>
                    <td className="px-4 py-3" data-node-id="b5dad90a-8739-11f1-ab84-c2e530dc194e">
                      <div className="flex items-center gap-1.5 flex-wrap" data-node-id="b5dab984-8739-11f1-ab84-c2e530dc194e">
                        <button
                          onClick={() => viewOrder(o.id)}
                          className="px-2 py-1 rounded-xl text-xs font-bold text-primary-600 bg-primary-50 hover:bg-primary-100"
                         data-node-id="b5dab664-8739-11f1-ab84-c2e530dc194e">
                          详情
                        </button>
                        {getNextStatus(o.status as OrderStatus).map((ns) => (
                          <button
                            key={ns}
                            onClick={() => handleUpdateStatus(o.id, ns)}
                            className={`px-2 py-1 rounded-xl text-xs font-bold ${
                              ns === '已取消' ? 'text-error bg-error/10 hover:bg-error/20' :
                              ns === '已确认' ? 'text-primary-600 bg-primary-50 hover:bg-primary-100' :
                              'text-emerald-700 bg-success/15 hover:bg-success/25'
                            }`}
                           data-node-id="b5daee0e-8739-11f1-ab84-c2e530dc194e">
                            {ns}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-cream-200" data-node-id="b5dae4ae-8739-11f1-ab84-c2e530dc194e">
            {orders.map((o) => (
              <div key={o.id} className="p-4 hover:bg-cream-50 transition-colors" data-node-id="b5dac384-8739-11f1-ab84-c2e530dc194e">
                <div className="flex items-center justify-between mb-2" data-node-id="b5daccee-8739-11f1-ab84-c2e530dc194e">
                  <div data-node-id="b5dae8aa-8739-11f1-ab84-c2e530dc194e">
                    <div className="font-bold text-ink-500" data-node-id="b5dac640-8739-11f1-ab84-c2e530dc194e">{o.username}</div>
                    <div className="text-xs text-ink-300" data-node-id="b5dac762-8739-11f1-ab84-c2e530dc194e">{o.department} · {o.date}</div>
                  </div>
                  <div className="text-right" data-node-id="b5daebac-8739-11f1-ab84-c2e530dc194e">
                    <StatusBadge status={o.status}  data-node-id="b5dab6e6-8739-11f1-ab84-c2e530dc194e"/>
                    <div className="text-sm font-black gradient-text-primary mt-1" data-node-id="b5daba10-8739-11f1-ab84-c2e530dc194e">¥{Number(o.total_price).toFixed(2)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap" data-node-id="b5dad342-8739-11f1-ab84-c2e530dc194e">
                  <button
                    onClick={() => viewOrder(o.id)}
                    className="px-2 py-1 rounded-xl text-xs font-bold text-primary-600 bg-primary-50"
                   data-node-id="b5dad9aa-8739-11f1-ab84-c2e530dc194e">
                    详情
                  </button>
                  {getNextStatus(o.status as OrderStatus).map((ns) => (
                    <button
                      key={ns}
                      onClick={() => handleUpdateStatus(o.id, ns)}
                      className={`px-2 py-1 rounded-xl text-xs font-bold ${
                        ns === '已取消' ? 'text-error bg-error/10' :
                        ns === '已确认' ? 'text-primary-600 bg-primary-50' :
                        'text-emerald-700 bg-success/15'
                      }`}
                     data-node-id="b5dabbdc-8739-11f1-ab84-c2e530dc194e">
                      {ns}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 订单详情弹窗 */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-500/30 backdrop-blur-sm animate-pop" role="dialog" aria-modal="true" data-node-id="b5dab7b8-8739-11f1-ab84-c2e530dc194e">
          <div className="bg-cream-50 rounded-3xl shadow-pop max-w-md w-full max-h-[80vh] flex flex-col border-2 border-cream-300 overflow-hidden" data-node-id="b5dac956-8739-11f1-ab84-c2e530dc194e">
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-br from-primary-400 to-accent-400 text-white" data-node-id="b5dab858-8739-11f1-ab84-c2e530dc194e">
              <div data-node-id="b5daecce-8739-11f1-ab84-c2e530dc194e">
                <h2 className="text-lg font-bold flex items-center gap-2" data-node-id="b5daed64-8739-11f1-ab84-c2e530dc194e">
                  <Sparkles className="w-5 h-5"  data-node-id="b5dac06e-8739-11f1-ab84-c2e530dc194e"/>
                  订单详情
                </h2>
                <p className="text-xs opacity-90" data-node-id="b5daf0fc-8739-11f1-ab84-c2e530dc194e">{selectedOrder.date} · {selectedOrder.user_profiles?.username}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center" data-node-id="b5daf192-8739-11f1-ab84-c2e530dc194e">
                <X className="w-4 h-4"  data-node-id="b5dac1fe-8739-11f1-ab84-c2e530dc194e"/>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 anime-scrollbar" data-node-id="b5dababa-8739-11f1-ab84-c2e530dc194e">
              <div className="flex items-center justify-between mb-3 pb-3 border-b-2 border-dashed border-cream-300" data-node-id="b5dade32-8739-11f1-ab84-c2e530dc194e">
                <span className="text-sm font-bold text-ink-400" data-node-id="b5dacd8e-8739-11f1-ab84-c2e530dc194e">状态</span>
                <StatusBadge status={selectedOrder.status}  data-node-id="b5dad3ce-8739-11f1-ab84-c2e530dc194e"/>
              </div>
              <div className="space-y-2 mb-4" data-node-id="b5dadf5e-8739-11f1-ab84-c2e530dc194e">
                {selectedOrder.order_items?.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm p-2 rounded-xl bg-white border border-cream-300" data-node-id="b5dac17c-8739-11f1-ab84-c2e530dc194e">
                    <span className="font-semibold text-ink-500" data-node-id="b5dac6d6-8739-11f1-ab84-c2e530dc194e">{item.dish_name_snapshot} × {item.quantity}</span>
                    <span className="font-bold text-primary-600" data-node-id="b5dac8a2-8739-11f1-ab84-c2e530dc194e">¥{(item.dish_price_snapshot * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-black pt-3 border-t-2 border-dashed border-cream-300" data-node-id="b5daec42-8739-11f1-ab84-c2e530dc194e">
                <span className="text-ink-500" data-node-id="b5dab8e4-8739-11f1-ab84-c2e530dc194e">总计</span>
                <span className="text-xl gradient-text-primary" data-node-id="b5dabb46-8739-11f1-ab84-c2e530dc194e">¥{selectedOrder.total_price.toFixed(2)}</span>
              </div>
              {selectedOrder.note && (
                <div className="mt-3 text-sm text-ink-300 flex items-start gap-1" data-node-id="b5dab498-8739-11f1-ab84-c2e530dc194e">
                  <span data-node-id="b5daef1c-8739-11f1-ab84-c2e530dc194e">💬</span> 备注：{selectedOrder.note}
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t-2 border-dashed border-cream-300 bg-white flex gap-2 flex-wrap" data-node-id="b5dad478-8739-11f1-ab84-c2e530dc194e">
              {getNextStatus(selectedOrder.status).map((ns) => (
                <button
                  key={ns}
                  onClick={async () => {
                    await handleUpdateStatus(selectedOrder.id, ns);
                  }}
                  className={`flex-1 py-2 rounded-2xl text-sm font-bold ${
                    ns === '已取消' ? 'bg-error/10 text-error hover:bg-error/20' :
                    ns === '已确认' ? 'bg-primary-50 text-primary-700 hover:bg-primary-100' :
                    'bg-success/15 text-emerald-700 hover:bg-success/25'
                  }`}
                 data-node-id="b5daefbc-8739-11f1-ab84-c2e530dc194e">
                  {ns}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
