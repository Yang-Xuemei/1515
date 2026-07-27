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
    <div data-node-id="b5d2e254-8739-11f1-ab84-c2e530dc194e">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3" data-node-id="b5d2cac6-8739-11f1-ab84-c2e530dc194e">
        <div data-node-id="b5d2e420-8739-11f1-ab84-c2e530dc194e">
          <h1 className="text-2xl font-black gradient-text-primary mb-1 flex items-center gap-2" data-node-id="b5d2e36c-8739-11f1-ab84-c2e530dc194e">
            <BarChart3 className="w-6 h-6 text-primary-500"  data-node-id="b5d2e4de-8739-11f1-ab84-c2e530dc194e"/>
            当日汇总
          </h1>
          <p className="text-sm text-ink-300" data-node-id="b5d2e7c2-8739-11f1-ab84-c2e530dc194e">按菜品统计当日订单需求 ✨</p>
        </div>
        <div className="flex gap-2" data-node-id="b5d2e84e-8739-11f1-ab84-c2e530dc194e">
          <button
            onClick={() => exportSummaryCSV(summary, date)}
            className="anime-btn anime-btn-secondary"
            style={{ padding: '0.5rem 0.875rem', fontSize: '0.875rem' }}
           data-node-id="b5d2c0d0-8739-11f1-ab84-c2e530dc194e">
            <FileText className="w-4 h-4"  data-node-id="b5d2b680-8739-11f1-ab84-c2e530dc194e"/> CSV
          </button>
          <button
            onClick={() => exportSummaryPDF(summary, date)}
            className="anime-btn anime-btn-secondary"
            style={{ padding: '0.5rem 0.875rem', fontSize: '0.875rem' }}
           data-node-id="b5d2c562-8739-11f1-ab84-c2e530dc194e">
            <Download className="w-4 h-4"  data-node-id="b5d2cb48-8739-11f1-ab84-c2e530dc194e"/> PDF
          </button>
        </div>
      </div>

      {/* 日期选择 */}
      <div className="anime-card p-5 mb-4 bg-gradient-to-br from-primary-50 via-cream-50 to-accent-50" data-node-id="b5d2cf1c-8739-11f1-ab84-c2e530dc194e">
        <div className="flex items-center gap-3 flex-wrap" data-node-id="b5d2c5f8-8739-11f1-ab84-c2e530dc194e">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center shadow-pop" data-node-id="b5d2cbde-8739-11f1-ab84-c2e530dc194e">
            <Sparkles className="w-5 h-5 text-white"  data-node-id="b5d2bc5c-8739-11f1-ab84-c2e530dc194e"/>
          </div>
          <label className="text-sm font-bold text-ink-500" data-node-id="b5d2cfa8-8739-11f1-ab84-c2e530dc194e">选择日期：</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="anime-input w-auto"
           data-node-id="b5d2bcf2-8739-11f1-ab84-c2e530dc194e"/>
          {summary.length > 0 && (
            <div className="ml-auto text-sm flex items-center gap-3" data-node-id="b5d2cc74-8739-11f1-ab84-c2e530dc194e">
              <div data-node-id="b5d2c166-8739-11f1-ab84-c2e530dc194e">
                <span className="text-ink-300 font-semibold" data-node-id="b5d2ccf6-8739-11f1-ab84-c2e530dc194e">菜品数：</span>
                <span className="font-black gradient-text-primary" data-node-id="b5d2d020-8739-11f1-ab84-c2e530dc194e">{summary.length}</span>
              </div>
              <div data-node-id="b5d2c67a-8739-11f1-ab84-c2e530dc194e">
                <span className="text-ink-300 font-semibold" data-node-id="b5d2b7c0-8739-11f1-ab84-c2e530dc194e">总份数：</span>
                <span className="font-black gradient-text-primary" data-node-id="b5d2bd9c-8739-11f1-ab84-c2e530dc194e">{totalQuantity}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20" data-node-id="b5d2b888-8739-11f1-ab84-c2e530dc194e">
          <div className="relative w-16 h-16 mx-auto mb-4" data-node-id="b5d2c9a4-8739-11f1-ab84-c2e530dc194e">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-300 to-accent-300 opacity-30 animate-pulse"  data-node-id="b5d2c26a-8739-11f1-ab84-c2e530dc194e"/>
            <div className="absolute inset-0 flex items-center justify-center text-3xl animate-bounce-soft" data-node-id="b5d2c706-8739-11f1-ab84-c2e530dc194e">📊</div>
          </div>
        </div>
      ) : summary.length === 0 ? (
        <div className="text-center py-16 anime-card" data-node-id="b5d2b932-8739-11f1-ab84-c2e530dc194e">
          <div className="text-5xl mb-3 animate-bounce-soft" data-node-id="b5d2c300-8739-11f1-ab84-c2e530dc194e">📦</div>
          <p className="font-bold text-ink-400" data-node-id="b5d2c792-8739-11f1-ab84-c2e530dc194e">当日暂无订单数据</p>
        </div>
      ) : (
        <div className="anime-card overflow-hidden" data-node-id="b5d2c3b4-8739-11f1-ab84-c2e530dc194e">
          <div className="hidden sm:block overflow-x-auto anime-scrollbar" data-node-id="b5d2e5a6-8739-11f1-ab84-c2e530dc194e">
            <table className="w-full text-sm" data-node-id="b5d2d1ba-8739-11f1-ab84-c2e530dc194e">
              <thead className="bg-gradient-to-r from-cream-50 to-white border-b-2 border-dashed border-cream-300" data-node-id="b5d2cd8c-8739-11f1-ab84-c2e530dc194e">
                <tr data-node-id="b5d2be46-8739-11f1-ab84-c2e530dc194e">
                  <th className="text-left px-4 py-3 font-bold text-ink-500" data-node-id="b5d2c440-8739-11f1-ab84-c2e530dc194e">#</th>
                  <th className="text-left px-4 py-3 font-bold text-ink-500" data-node-id="b5d2c814-8739-11f1-ab84-c2e530dc194e">菜品</th>
                  <th className="text-left px-4 py-3 font-bold text-ink-500" data-node-id="b5d2b9c8-8739-11f1-ab84-c2e530dc194e">单位</th>
                  <th className="text-right px-4 py-3 font-bold text-ink-500" data-node-id="b5d2bedc-8739-11f1-ab84-c2e530dc194e">总数量</th>
                  <th className="text-right px-4 py-3 font-bold text-ink-500" data-node-id="b5d2c896-8739-11f1-ab84-c2e530dc194e">占比</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200" data-node-id="b5d2d0a2-8739-11f1-ab84-c2e530dc194e">
                {summary.map((row, idx) => {
                  const percentage = totalQuantity > 0 ? ((Number(row.total_quantity) / totalQuantity) * 100).toFixed(1) : '0';
                  return (
                    <tr key={row.dish_id + idx} className="hover:bg-cream-50 transition-colors animate-pop" style={{ animationDelay: `${idx * 30}ms`, animationFillMode: 'both' }} data-node-id="b5d2baa4-8739-11f1-ab84-c2e530dc194e">
                      <td className="px-4 py-3" data-node-id="b5d2e646-8739-11f1-ab84-c2e530dc194e">
                        <span className="w-7 h-7 rounded-xl bg-primary-50 text-primary-600 inline-flex items-center justify-center text-xs font-black" data-node-id="b5d2ca26-8739-11f1-ab84-c2e530dc194e">{idx + 1}</span>
                      </td>
                      <td className="px-4 py-3 font-bold text-ink-500" data-node-id="b5d2e970-8739-11f1-ab84-c2e530dc194e">{row.dish_name}</td>
                      <td className="px-4 py-3" data-node-id="b5d2e722-8739-11f1-ab84-c2e530dc194e">
                        <span className="anime-badge bg-cream-100 text-ink-400 border border-cream-300" data-node-id="b5d2ea06-8739-11f1-ab84-c2e530dc194e">{row.unit}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-black gradient-text-primary text-lg" data-node-id="b5d2ea88-8739-11f1-ab84-c2e530dc194e">{row.total_quantity}</td>
                      <td className="px-4 py-3 text-right" data-node-id="b5d2eb28-8739-11f1-ab84-c2e530dc194e">
                        <div className="inline-flex items-center gap-2" data-node-id="b5d2ebdc-8739-11f1-ab84-c2e530dc194e">
                          <div className="w-16 h-2 rounded-full bg-cream-200 overflow-hidden" data-node-id="b5d2ce0e-8739-11f1-ab84-c2e530dc194e">
                            <div
                              className="h-full bg-gradient-to-r from-primary-400 to-accent-400"
                              style={{ width: `${percentage}%` }}
                             data-node-id="b5d2d23c-8739-11f1-ab84-c2e530dc194e"/>
                          </div>
                          <span className="text-ink-400 font-bold text-xs" data-node-id="b5d2d124-8739-11f1-ab84-c2e530dc194e">{percentage}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="sm:hidden divide-y divide-cream-200" data-node-id="b5d2bf7c-8739-11f1-ab84-c2e530dc194e">
            {summary.map((row, idx) => {
              const percentage = totalQuantity > 0 ? ((Number(row.total_quantity) / totalQuantity) * 100).toFixed(1) : '0';
              return (
                <div key={row.dish_id + idx} className="p-4 flex items-center justify-between" data-node-id="b5d2bb44-8739-11f1-ab84-c2e530dc194e">
                  <div data-node-id="b5d2c4d6-8739-11f1-ab84-c2e530dc194e">
                    <div className="font-bold text-ink-500" data-node-id="b5d2bbd0-8739-11f1-ab84-c2e530dc194e">{row.dish_name}</div>
                    <div className="text-xs text-ink-300 mt-0.5" data-node-id="b5d2c01c-8739-11f1-ab84-c2e530dc194e">
                      <span className="anime-badge bg-cream-100 text-ink-400 border border-cream-300 mr-1" data-node-id="b5d2ce90-8739-11f1-ab84-c2e530dc194e">{row.unit}</span>
                      占比 {percentage}%
                    </div>
                  </div>
                  <div className="text-xl font-black gradient-text-primary" data-node-id="b5d2c90e-8739-11f1-ab84-c2e530dc194e">{row.total_quantity}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
