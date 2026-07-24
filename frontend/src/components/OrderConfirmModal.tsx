import React from 'react';
import type { CartItem } from '../types';
import { X, ShoppingBag, Sparkles } from 'lucide-react';

interface OrderConfirmModalProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  date: string;
  timeWindowInfo?: string;
}

export function OrderConfirmModal({
  open,
  items,
  onClose,
  onConfirm,
  loading,
  date,
  timeWindowInfo,
}: OrderConfirmModalProps) {
  if (!open) return null;

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-500/30 backdrop-blur-sm animate-pop" role="dialog" aria-modal="true" data-node-id="8b6fceba-8738-11f1-8c0f-c2e530dc194e">
      <div className="bg-cream-50 rounded-3xl shadow-pop max-w-md w-full max-h-[90vh] flex flex-col border-2 border-cream-300 overflow-hidden" data-node-id="8b6fc906-8738-11f1-8c0f-c2e530dc194e">
        {/* Header */}
        <div className="relative flex items-center justify-between px-6 py-4 bg-gradient-to-br from-primary-400 to-accent-400 text-white" data-node-id="8b6fccbc-8738-11f1-8c0f-c2e530dc194e">
          <div className="flex items-center gap-2" data-node-id="8b6fd676-8738-11f1-8c0f-c2e530dc194e">
            <div className="w-9 h-9 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center" data-node-id="8b6fc4b0-8738-11f1-8c0f-c2e530dc194e">
              <ShoppingBag className="w-5 h-5"  data-node-id="8b6fcadc-8738-11f1-8c0f-c2e530dc194e"/>
            </div>
            <div data-node-id="8b6fc9a6-8738-11f1-8c0f-c2e530dc194e">
              <h2 className="text-lg font-bold" data-node-id="8b6fd702-8738-11f1-8c0f-c2e530dc194e">确认订单</h2>
              <div className="text-xs opacity-90" data-node-id="8b6fd7fc-8738-11f1-8c0f-c2e530dc194e">用餐日期：{date}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            aria-label="关闭"
           data-node-id="8b6fd888-8738-11f1-8c0f-c2e530dc194e">
            <X className="w-4 h-4"  data-node-id="8b6fd25c-8738-11f1-8c0f-c2e530dc194e"/>
          </button>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-6 py-4 anime-scrollbar" data-node-id="8b6fc622-8738-11f1-8c0f-c2e530dc194e">
          <div className="flex items-center justify-between mb-3" data-node-id="8b6fcf50-8738-11f1-8c0f-c2e530dc194e">
            <div className="text-sm font-bold text-ink-500 flex items-center gap-1.5" data-node-id="8b6fd090-8738-11f1-8c0f-c2e530dc194e">
              <Sparkles className="w-4 h-4 text-accent-500"  data-node-id="8b6fc6d6-8738-11f1-8c0f-c2e530dc194e"/>
              已选菜品
            </div>
            <div className="text-xs text-ink-300" data-node-id="8b6fd2f2-8738-11f1-8c0f-c2e530dc194e">共 {totalQty} 份</div>
          </div>

          <div className="space-y-2" data-node-id="8b6fd392-8738-11f1-8c0f-c2e530dc194e">
            {items.map((item) => (
              <div
                key={item.dish_id}
                className="flex justify-between items-start py-3 px-3 rounded-2xl bg-white border border-cream-300 hover:border-primary-200 transition-colors"
               data-node-id="8b6fc79e-8738-11f1-8c0f-c2e530dc194e">
                <div className="flex-1 min-w-0" data-node-id="8b6fd13a-8738-11f1-8c0f-c2e530dc194e">
                  <div className="text-sm font-semibold text-ink-500" data-node-id="8b6fcb72-8738-11f1-8c0f-c2e530dc194e">{item.dish_name}</div>
                  <div className="text-xs text-ink-300 mt-0.5" data-node-id="8b6fcd5c-8738-11f1-8c0f-c2e530dc194e">
                    ¥{item.price.toFixed(2)} / {item.unit} × {item.quantity}
                  </div>
                </div>
                <div className="text-sm font-bold text-primary-600" data-node-id="8b6fd41e-8738-11f1-8c0f-c2e530dc194e">
                  ¥{(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t-2 border-dashed border-cream-300 bg-white" data-node-id="8b6fca50-8738-11f1-8c0f-c2e530dc194e">
          <div className="flex justify-between items-center mb-4" data-node-id="8b6fc83e-8738-11f1-8c0f-c2e530dc194e">
            <span className="text-sm font-semibold text-ink-400" data-node-id="8b6fd1d0-8738-11f1-8c0f-c2e530dc194e">总计</span>
            <div className="text-right" data-node-id="8b6fd4b4-8738-11f1-8c0f-c2e530dc194e">
              <span className="text-2xl font-black gradient-text-primary" data-node-id="8b6fd536-8738-11f1-8c0f-c2e530dc194e">¥{total.toFixed(2)}</span>
            </div>
          </div>
          {timeWindowInfo && (
            <div className="text-xs text-ink-300 mb-3 px-3 py-2 bg-primary-50 rounded-xl" data-node-id="8b6fd784-8738-11f1-8c0f-c2e530dc194e">
              {timeWindowInfo}
            </div>
          )}
          <div className="flex gap-3" data-node-id="8b6fd5cc-8738-11f1-8c0f-c2e530dc194e">
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 anime-btn anime-btn-secondary"
             data-node-id="8b6fcc1c-8738-11f1-8c0f-c2e530dc194e">
              返回修改
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="flex-1 anime-btn anime-btn-primary"
             data-node-id="8b6fcdf2-8738-11f1-8c0f-c2e530dc194e">
              {loading ? '提交中...' : '确认下单'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
