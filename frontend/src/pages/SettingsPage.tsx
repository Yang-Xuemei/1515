import { useEffect, useState } from 'react';
import { getDailySetting, saveDailySetting, listDailySettings } from '../lib/api';
import type { DailySetting } from '../types';
import { Settings as SettingsIcon, Save, Clock, Check, AlertCircle } from 'lucide-react';

export default function SettingsPage() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('10:30');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [allSettings, setAllSettings] = useState<DailySetting[]>([]);

  const loadSetting = async () => {
    setLoading(true);
    try {
      const setting = await getDailySetting(date);
      if (setting) {
        setStartTime(setting.start_time.slice(0, 5));
        setEndTime(setting.end_time.slice(0, 5));
      } else {
        setStartTime('08:00');
        setEndTime('10:30');
      }

      const all = await listDailySettings();
      setAllSettings(all);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSetting(); }, [date]);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await saveDailySetting(date, `${startTime}:00`, `${endTime}:00`);
      setMessage({ type: 'success', text: '保存成功，即时生效' });
      await loadSetting();
    } catch (e) {
      setMessage({ type: 'error', text: e instanceof Error ? e.message : '保存失败' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1 flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-blue-600" />
          配置中心
        </h1>
        <p className="text-sm text-gray-500">管理每日订餐时间窗配置</p>
      </div>

      {/* 当前配置 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-blue-600" />
          <h2 className="font-semibold text-gray-900">订餐时间窗</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">目标日期</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">截止时间</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
          </div>
        </div>

        {message && (
          <div className={`mb-4 px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 ${
            message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {message.text}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? '保存中...' : '保存配置'}
        </button>
      </div>

      {/* 历史配置 */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">已配置的时间窗</h2>
        </div>
        {allSettings.length === 0 ? (
          <div className="text-center py-12 text-gray-500 text-sm">
            暂无配置记录
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {allSettings.map((s) => (
              <div key={s.id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900">{s.date}</div>
                  <div className="text-xs text-gray-500">
                    {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                  </div>
                </div>
                <button
                  onClick={() => setDate(s.date)}
                  className="px-3 py-1.5 rounded text-xs font-medium text-blue-600 hover:bg-blue-50"
                >
                  编辑
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
