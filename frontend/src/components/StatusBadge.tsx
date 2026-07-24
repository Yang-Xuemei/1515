import type { OrderStatus } from '../types';

const STATUS_MAP: Record<OrderStatus, { bg: string; text: string; border: string }> = {
  '已提交': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  '已确认': { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  '已完成': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  '已取消': { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' },
};

export function StatusBadge({ status }: { status: OrderStatus | string }) {
  const style = STATUS_MAP[status as OrderStatus] || STATUS_MAP['已提交'];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style.bg} ${style.text} ${style.border}`}>
      {status}
    </span>
  );
}
