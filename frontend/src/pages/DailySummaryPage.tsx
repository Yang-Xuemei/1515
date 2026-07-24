import { useEffect, useState } from 'react';
import { adminGetDailySummary } from '../lib/api';
import type { DailySummaryRow } from '../types';
import { exportSummaryCSV, exportSummaryPDF } from '../lib/export-utils';
import { BarChart3, FileText, Download, Package } from 'lucide-react';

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
          <h1 className="text-2xl font-bold text-gray-900 mb-1 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            当日汇总
          </h1>
          <p className="text-sm text-gray-500">按菜品统计当日订单需求</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportSummaryCSV(summary, date)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <FileText className="w-4 h-4" /> CSV
          </button>
          <button
            onClick={() => exportSummaryPDF(summary, date)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Download className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>

      {/* 日期选择 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <label className="text-sm font-medium text-gray-700">选择日期：</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
          />
          {summary.length > 0 && (
            <div className="ml-auto text-sm">
              <span className="text-gray-500">菜品数：</span>
              <span className="font-semibold text-gray-900">{summary.length}</span>
              <span className="text-gray-500 ml-3">总份数：</span>
              <span className="font-semibold text-blue-600">{totalQuantity}</span>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : summary.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">当日暂无订单数据</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700">#</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700">菜品</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-700">单位</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-700">总数量</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-700">占比</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {summary.map((row, idx) => (
                  <tr key={row.dish_id + idx} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{row.dish_name}</td>
                    <td className="px-4 py-3 text-gray-600">{row.unit}</td>
                    <td className="px-4 py-3 text-right font-semibold text-blue-600">{row.total_quantity}</td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      {totalQuantity > 0 ? ((Number(row.total_quantity) / totalQuantity) * 100).toFixed(1) : 0}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="sm:hidden divide-y divide-gray-100">
            {summary.map((row, idx) => (
              <div key={row.dish_id + idx} className="p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900">{row.dish_name}</div>
                  <div className="text-xs text-gray-500">{row.unit} · 占比 {totalQuantity > 0 ? ((Number(row.total_quantity) / totalQuantity) * 100).toFixed(1) : 0}%</div>
                </div>
                <div className="text-lg font-bold text-blue-600">{row.total_quantity}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
