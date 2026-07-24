import { useEffect, useState } from 'react';
import { getMyOrders } from '../lib/api';
import type { Order } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { CalendarDays, ChevronDown, ChevronUp, Package, ClipboardList, Clock } from 'lucide-react';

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

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="text-center py-20" data-node-id="8b7dbe4e-8738-11f1-8c0f-c2e530dc194e">
        <div className="relative w-16 h-16 mx-auto mb-4" data-node-id="8b7dd26c-8738-11f1-8c0f-c2e530dc194e">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-300 to-accent-300 opacity-30 animate-pulse"  data-node-id="8b7dc362-8738-11f1-8c0f-c2e530dc194e"/>
          <div className="absolute inset-0 flex items-center justify-center text-3xl animate-bounce-soft" data-node-id="8b7dc7cc-8738-11f1-8c0f-c2e530dc194e">📦</div>
        </div>
        <div className="text-sm font-semibold text-ink-300" data-node-id="8b7dd69a-8738-11f1-8c0f-c2e530dc194e">加载订单中...</div>
      </div>
    );
  }

  return (
    <div data-node-id="8b7dc01a-8738-11f1-8c0f-c2e530dc194e">
      <div className="mb-6" data-node-id="8b7dcb0a-8738-11f1-8c0f-c2e530dc194e">
        <h1 className="text-2xl font-black gradient-text-primary mb-1 flex items-center gap-2" data-node-id="8b7dc0e2-8738-11f1-8c0f-c2e530dc194e">
          <ClipboardList className="w-6 h-6 text-primary-500"  data-node-id="8b7dd2ee-8738-11f1-8c0f-c2e530dc194e"/>
          我的订单
        </h1>
        <p className="text-sm text-ink-300" data-node-id="8b7dc240-8738-11f1-8c0f-c2e530dc194e">查看您的订餐记录 ✨</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16 anime-card" data-node-id="8b7dcbaa-8738-11f1-8c0f-c2e530dc194e">
          <div className="text-5xl mb-3 animate-bounce-soft" data-node-id="8b7dc3e4-8738-11f1-8c0f-c2e530dc194e">🍽️</div>
          <p className="font-bold text-ink-400 mb-1" data-node-id="8b7dc84e-8738-11f1-8c0f-c2e530dc194e">暂无订单</p>
          <p className="text-xs text-ink-300" data-node-id="8b7dc8da-8738-11f1-8c0f-c2e530dc194e">去"今日点餐"开始您的第一份订单吧~</p>
        </div>
      ) : (
        <div className="space-y-3" data-node-id="8b7dce48-8738-11f1-8c0f-c2e530dc194e">
          {orders.map((order, idx) => {
            const isExpanded = expandedId === order.id;
            return (
              <div
                key={order.id}
                className="anime-card anime-card-hover overflow-hidden animate-pop"
                style={{ animationDelay: `${idx * 50}ms`, animationFillMode: 'both' }}
               data-node-id="8b7dccfe-8738-11f1-8c0f-c2e530dc194e">
                <div
                  className="px-4 py-3 cursor-pointer hover:bg-cream-50 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                 data-node-id="8b7dcee8-8738-11f1-8c0f-c2e530dc194e">
                  <div className="flex items-center justify-between gap-3" data-node-id="8b7dd140-8738-11f1-8c0f-c2e530dc194e">
                    <div className="flex-1 min-w-0" data-node-id="8b7dd384-8738-11f1-8c0f-c2e530dc194e">
                      <div className="flex items-center gap-2 mb-1 flex-wrap" data-node-id="8b7dcf7e-8738-11f1-8c0f-c2e530dc194e">
                        <span className="flex items-center gap-1 text-sm font-bold text-ink-500" data-node-id="8b7dd406-8738-11f1-8c0f-c2e530dc194e">
                          <CalendarDays className="w-4 h-4 text-primary-500"  data-node-id="8b7dc466-8738-11f1-8c0f-c2e530dc194e"/>
                          {order.date}
                        </span>
                        <StatusBadge status={order.status}  data-node-id="8b7dd71c-8738-11f1-8c0f-c2e530dc194e"/>
                      </div>
                      <div className="text-xs text-ink-300" data-node-id="8b7dd1e0-8738-11f1-8c0f-c2e530dc194e">
                        {order.order_items?.length || 0} 种菜品 · 共{' '}
                        {order.order_items?.reduce((s, i) => s + i.quantity, 0) || 0} 份
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0" data-node-id="8b7dd79e-8738-11f1-8c0f-c2e530dc194e">
                      <div className="text-xl font-black gradient-text-primary" data-node-id="8b7dd014-8738-11f1-8c0f-c2e530dc194e">¥{order.total_price.toFixed(2)}</div>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-ink-200 ml-auto"  data-node-id="8b7dd488-8738-11f1-8c0f-c2e530dc194e"/> : <ChevronDown className="w-4 h-4 text-ink-200 ml-auto"  data-node-id="8b7dc4de-8738-11f1-8c0f-c2e530dc194e"/>}
                    </div>
                  </div>
                </div>

                {isExpanded && order.order_items && (
                  <div className="px-4 pb-4 pt-1 border-t-2 border-dashed border-cream-300 bg-gradient-to-b from-cream-50 to-white" data-node-id="8b7dc61e-8738-11f1-8c0f-c2e530dc194e">
                    <div className="space-y-2 mt-2" data-node-id="8b7dc6be-8738-11f1-8c0f-c2e530dc194e">
                      {order.order_items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm" data-node-id="8b7dd514-8738-11f1-8c0f-c2e530dc194e">
                          <div className="flex items-center gap-2 flex-1 min-w-0" data-node-id="8b7dc196-8738-11f1-8c0f-c2e530dc194e">
                            <div className="w-7 h-7 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0" data-node-id="8b7dd596-8738-11f1-8c0f-c2e530dc194e">
                              <Package className="w-3.5 h-3.5 text-primary-500"  data-node-id="8b7dc952-8738-11f1-8c0f-c2e530dc194e"/>
                            </div>
                            <span className="font-semibold text-ink-500 truncate" data-node-id="8b7dd820-8738-11f1-8c0f-c2e530dc194e">{item.dish_name_snapshot}</span>
                            <span className="text-xs text-ink-300 flex-shrink-0" data-node-id="8b7dc9de-8738-11f1-8c0f-c2e530dc194e">
                              ¥{item.dish_price_snapshot.toFixed(2)}/{item.unit_snapshot} × {item.quantity}
                            </span>
                          </div>
                          <span className="text-sm font-bold text-primary-600 flex-shrink-0" data-node-id="8b7dc2d6-8738-11f1-8c0f-c2e530dc194e">
                            ¥{(item.dish_price_snapshot * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                    {order.note && (
                      <div className="mt-3 pt-2 border-t border-cream-300 text-xs text-ink-300 flex items-start gap-1" data-node-id="8b7dd0aa-8738-11f1-8c0f-c2e530dc194e">
                        <span data-node-id="8b7dd618-8738-11f1-8c0f-c2e530dc194e">💬</span> 备注：{order.note}
                      </div>
                    )}
                    <div className="mt-2 text-xs text-ink-200 flex items-center gap-1" data-node-id="8b7dca74-8738-11f1-8c0f-c2e530dc194e">
                      <Clock className="w-3 h-3"  data-node-id="8b7dc740-8738-11f1-8c0f-c2e530dc194e"/>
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
