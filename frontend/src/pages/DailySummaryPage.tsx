import { useEffect, useState } from 'react';
import { adminGetDailySummary } from '../lib/api';
import type { DailySummaryRow } from '../types';
import { exportSummaryCSV, exportSummaryPDF } from '../lib/export-utils';
import { BarChart3, FileText, Download, Sparkles } from 'lucide-react';

export default function DailySummaryPage() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [summary, setSummary] = useState<DailySummaryRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminGetDailySummary(date);
      setSummary(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [date]);

  const totalQuantity = summary.reduce((s, r) => s + Number(r.total_quantity), 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black gradient-text-primary mb-1 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary-500" />
            当日汇总
          </h1>
          <p className="text-sm text-ink-300">按菜品统计当日订单需求 ✨</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportSummaryCSV(summary, date)}
            className="anime-btn anime-btn-secondary"
            style={{ padding: '0.5rem 0.875rem', fontSize: '0.875rem' }}
          >
            <FileText className="w-4 h-4" /> CSV
          </button>
          <button
            onClick={() => exportSummaryPDF(summary, date)}
            className="anime-btn anime-btn-secondary"
            style={{ padding: '0.5rem 0.875rem', fontSize: '0.875rem' }}
          >
            <Download className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>

      {/* 日期选择 */}
      <div className="anime-card p-5 mb-4 bg-gradient-to-br from-primary-50 via-cream-50 to-accent-50">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center shadow-pop">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <label className="text-sm font-bold text-ink-500">选择日期：</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="anime-input w-auto"
          />
          {summary.length > 0 && (
            <div className="ml-auto text-sm flex items-center gap-3">
              <div>
                <span className="text-ink-300 font-semibold">菜品数：</span>
                <span className="font-black gradient-text-primary">{summary.length}</span>
              </div>
              <div>
                <span className="text-ink-300 font-semibold">总份数：</span>
                <span className="font-black gradient-text-primary">{totalQuantity}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-300 to-accent-300 opacity-30 animate-pulse" />
            <div className="absolute inset-0 flex items-center justify-center text-3xl animate-bounce-soft">📊</div>
          </div>
        </div>
      ) : summary.length === 0 ? (
        <div className="text-center py-16 anime-card">
          <div className="text-5xl mb-3 animate-bounce-soft">📦</div>
          <p className="font-bold text-ink-400">当日暂无订单数据</p>
        </div>
      ) : (
        <div className="anime-card overflow-hidden">
          <div className="hidden sm:block overflow-x-auto anime-scrollbar">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-cream-50 to-white border-b-2 border-dashed border-cream-300">
                <tr>
                  <th className="text-left px-4 py-3 font-bold text-ink-500">#</th>
                  <th className="text-left px-4 py-3 font-bold text-ink-500">菜品</th>
                  <th className="text-left px-4 py-3 font-bold text-ink-500">单位</th>
                  <th className="text-right px-4 py-3 font-bold text-ink-500">总数量</th>
                  <th className="text-right px-4 py-3 font-bold text-ink-500">占比</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {summary.map((row, idx) => {
                  const percentage = totalQuantity > 0 ? ((Number(row.total_quantity) / totalQuantity) * 100).toFixed(1) : '0';
                  return (
                    <tr key={row.dish_id + idx} className="hover:bg-cream-50 transition-colors animate-pop" style={{ animationDelay: `${idx * 30}ms`, animationFillMode: 'both' }}>
                      <td className="px-4 py-3">
                        <span className="w-7 h-7 rounded-xl bg-primary-50 text-primary-600 inline-flex items-center justify-center text-xs font-black">{idx + 1}</span>
                      </td>
                      <td className="px-4 py-3 font-bold text-ink-500">{row.dish_name}</td>
                      <td className="px-4 py-3">
                        <span className="anime-badge bg-cream-100 text-ink-400 border border-cream-300">{row.unit}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-black gradient-text-primary text-lg">{row.total_quantity}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <div className="w-16 h-2 rounded-full bg-cream-200 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-primary-400 to-accent-400"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-ink-400 font-bold text-xs">{percentage}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="sm:hidden divide-y divide-cream-200">
            {summary.map((row, idx) => {
              const percentage = totalQuantity > 0 ? ((Number(row.total_quantity) / totalQuantity) * 100).toFixed(1) : '0';
              return (
                <div key={row.dish_id + idx} className="p-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-ink-500">{row.dish_name}</div>
                    <div className="text-xs text-ink-300 mt-0.5">
                      <span className="anime-badge bg-cream-100 text-ink-400 border border-cream-300 mr-1">{row.unit}</span>
                      占比 {percentage}%
                    </div>
                  </div>
                  <div className="text-xl font-black gradient-text-primary">{row.total_quantity}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
