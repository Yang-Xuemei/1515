import React from 'react';
import type { CartItem } from '../types';
import { X, ShoppingBag } from 'lucide-react';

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" role="dialog" aria-modal="true">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">确认订单</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-gray-100" aria-label="关闭">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="text-sm text-gray-600 mb-3">用餐日期：{date}</div>

          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.dish_id} className="flex justify-between items-start py-2 border-b border-gray-50 last:border-0">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900">{item.dish_name}</div>
                  <div className="text-xs text-gray-500">
                    ¥{item.price.toFixed(2)} / {item.unit} × {item.quantity}
                  </div>
                </div>
                <div className="text-sm font-semibold text-gray-900">
                  ¥{(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm text-gray-600">总金额</span>
            <span className="text-xl font-bold text-red-600">¥{total.toFixed(2)}</span>
          </div>
          {timeWindowInfo && (
            <div className="text-xs text-gray-500 mb-3">{timeWindowInfo}</div>
          )}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
              disabled={loading}
            >
              返回修改
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-4 py-2.5 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? '提交中...' : '确认下单'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
