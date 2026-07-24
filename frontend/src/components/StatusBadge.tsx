import type { OrderStatus } from '../types';

const STATUS_MAP: Record<OrderStatus, { bg: string; text: string; border: string; icon: string }> = {
  '已提交': { bg: 'bg-info/10', text: 'text-info', border: 'border-info/30', icon: '●' },
  '已确认': { bg: 'bg-primary-100', text: 'text-primary-700', border: 'border-primary-300', icon: '✦' },
  '已完成': { bg: 'bg-success/15', text: 'text-emerald-700', border: 'border-success/30', icon: '✓' },
  '已取消': { bg: 'bg-ink-50', text: 'text-ink-300', border: 'border-ink-100', icon: '×' },
};

export function StatusBadge({ status }: { status: OrderStatus | string }) {
  const style = STATUS_MAP[status as OrderStatus] || STATUS_MAP['已提交'];
  return (
    <span className={`anime-badge ${style.bg} ${style.text} ${style.border}`} data-node-id="8b7187c8-8738-11f1-8c0f-c2e530dc194e">
      <span className="text-[10px]" data-node-id="8b7188e0-8738-11f1-8c0f-c2e530dc194e">{style.icon}</span>
      {status}
    </span>
  );
}
