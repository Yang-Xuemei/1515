import { useEffect, useState } from 'react';
import { adminListOrders, adminUpdateOrderStatus, getOrderById } from '../lib/api';
import type { Order, OrderStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { exportOrdersCSV, exportOrdersPDF } from '../lib/export-utils';
import { Download, Filter, ChevronDown, ChevronUp, FileText, X } from 'lucide-react';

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

  const handleExportCSV = () => {
    exportOrdersCSV(orders, `订单明细_${dateFilter}.csv`);
  };

  const handleExportPDF = () => {
    exportOrdersPDF(orders, `订单明细_${dateFilter}.pdf`);
  };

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
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">订单管理</h1>
          <p className="text-sm text-gray-500">查看和管理所有用户订单</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <FileText className="w-4 h-4" /> 导出 CSV
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Download className="w-4 h-4" /> 导出 PDF
          </button>
        </div>
      </div>

      {/* 筛选 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-4">
        <div className="flex items-center gap-2 mb-3 text-sm text-gray-700">
          <Filter className="w-4 h-4" />
          <span className="font-medium">筛选条件</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">日期</label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">部门</label>
            <input
              type="text"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              placeholder="全部部门"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">状态</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            >
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-20">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <p className="text-gray-500">暂无订单</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700">用户名</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700">部门</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700">日期</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700">金额</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700">状态</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{o.username}</td>
                    <td className="px-4 py-3 text-gray-600">{o.department}</td>
                    <td className="px-4 py-3 text-gray-600">{o.date}</td>
                    <td className="px-4 py-3 text-red-600 font-semibold">¥{Number(o.total_price).toFixed(2)}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          onClick={() => viewOrder(o.id)}
                          className="px-2 py-1 rounded text-xs font-medium text-blue-600 hover:bg-blue-50"
                        >
                          详情
                        </button>
                        {getNextStatus(o.status as OrderStatus).map((ns) => (
                          <button
                            key={ns}
                            onClick={() => handleUpdateStatus(o.id, ns)}
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              ns === '已取消' ? 'text-red-600 hover:bg-red-50' :
                              ns === '已确认' ? 'text-orange-600 hover:bg-orange-50' :
                              'text-green-600 hover:bg-green-50'
                            }`}
                          >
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
          <div className="md:hidden divide-y divide-gray-100">
            {orders.map((o) => (
              <div key={o.id} className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="font-medium text-gray-900">{o.username}</div>
                    <div className="text-xs text-gray-500">{o.department} · {o.date}</div>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={o.status} />
                    <div className="text-sm font-semibold text-red-600 mt-1">¥{Number(o.total_price).toFixed(2)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => viewOrder(o.id)}
                    className="px-2 py-1 rounded text-xs font-medium text-blue-600 bg-blue-50"
                  >
                    详情
                  </button>
                  {getNextStatus(o.status as OrderStatus).map((ns) => (
                    <button
                      key={ns}
                      onClick={() => handleUpdateStatus(o.id, ns)}
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        ns === '已取消' ? 'text-red-700 bg-red-50' :
                        ns === '已确认' ? 'text-orange-700 bg-orange-50' :
                        'text-green-700 bg-green-50'
                      }`}
                    >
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">订单详情</h2>
                <p className="text-xs text-gray-500">{selectedOrder.date} · {selectedOrder.user_profiles?.username}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1.5 rounded-md hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <span className="text-sm text-gray-600">状态</span>
                <StatusBadge status={selectedOrder.status} />
              </div>
              <div className="space-y-2 mb-4">
                {selectedOrder.order_items?.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-900">{item.dish_name_snapshot} × {item.quantity}</span>
                    <span className="text-gray-600">¥{(item.dish_price_snapshot * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-semibold pt-3 border-t border-gray-200">
                <span>总计</span>
                <span className="text-red-600">¥{selectedOrder.total_price.toFixed(2)}</span>
              </div>
              {selectedOrder.note && (
                <div className="mt-3 text-sm text-gray-600">备注：{selectedOrder.note}</div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex gap-2 flex-wrap">
              {getNextStatus(selectedOrder.status).map((ns) => (
                <button
                  key={ns}
                  onClick={async () => {
                    await handleUpdateStatus(selectedOrder.id, ns);
                  }}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                    ns === '已取消' ? 'bg-red-50 text-red-700 hover:bg-red-100' :
                    ns === '已确认' ? 'bg-orange-50 text-orange-700 hover:bg-orange-100' :
                    'bg-green-50 text-green-700 hover:bg-green-100'
                  }`}
                >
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
