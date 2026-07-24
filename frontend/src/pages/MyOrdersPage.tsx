import { useEffect, useState } from 'react';
import { getMyOrders } from '../lib/api';
import type { Order } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { CalendarDays, ChevronDown, ChevronUp, Package, UtensilsCrossed } from 'lucide-react';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getMyOrders();
      setOrders(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <div className="text-sm text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">我的订单</h1>
        <p className="text-sm text-gray-500">查看您的订餐记录</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <UtensilsCrossed className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">暂无订单</p>
          <p className="text-xs text-gray-400 mt-1">去"今日点餐"开始您的第一份订单吧</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const isExpanded = expandedId === order.id;
            return (
              <div key={order.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div
                  className="px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                          <CalendarDays className="w-4 h-4 text-blue-600" />
                          {order.date}
                        </span>
                        <StatusBadge status={order.status} />
                      </div>
                      <div className="text-xs text-gray-500">
                        {order.order_items?.length || 0} 种菜品 · 共{' '}
                        {order.order_items?.reduce((s, i) => s + i.quantity, 0) || 0} 份
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-lg font-bold text-red-600">¥{order.total_price.toFixed(2)}</div>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400 ml-auto" /> : <ChevronDown className="w-4 h-4 text-gray-400 ml-auto" />}
                    </div>
                  </div>
                </div>

                {isExpanded && order.order_items && (
                  <div className="px-4 pb-4 pt-1 border-t border-gray-100 bg-gray-50">
                    <div className="space-y-2">
                      {order.order_items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <Package className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span className="font-medium text-gray-900 truncate">{item.dish_name_snapshot}</span>
                            <span className="text-xs text-gray-500 flex-shrink-0">
                              ¥{item.dish_price_snapshot.toFixed(2)}/{item.unit_snapshot} × {item.quantity}
                            </span>
                          </div>
                          <span className="text-sm font-medium text-gray-700 flex-shrink-0">
                            ¥{(item.dish_price_snapshot * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                    {order.note && (
                      <div className="mt-3 pt-2 border-t border-gray-200 text-xs text-gray-500">
                        备注：{order.note}
                      </div>
                    )}
                    <div className="mt-2 text-xs text-gray-400">
                      下单时间：{new Date(order.created_at).toLocaleString('zh-CN')}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
