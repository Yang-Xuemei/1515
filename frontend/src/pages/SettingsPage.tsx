import { useEffect, useState } from 'react';
import { getDailySetting, saveDailySetting, listDailySettings } from '../lib/api';
import type { DailySetting } from '../types';
import { Settings as SettingsIcon, Save, Clock, Check, AlertCircle, Sparkles } from 'lucide-react';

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
      setMessage({ type: 'success', text: '保存成功，即时生效 ✨' });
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
        <h1 className="text-2xl font-black gradient-text-primary mb-1 flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-primary-500" />
          配置中心
        </h1>
        <p className="text-sm text-ink-300">管理每日订餐时间窗配置 ⚙️</p>
      </div>

      {/* 当前配置 */}
      <div className="anime-card p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center shadow-pop">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-ink-500">订餐时间窗</h2>
            <p className="text-xs text-ink-300">设置当天允许下单的时段</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-bold text-ink-500 mb-1">目标日期</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="anime-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-bold text-ink-500 mb-1">开始时间</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="anime-input"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-ink-500 mb-1">截止时间</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="anime-input"
            />
          </div>
        </div>

        {message && (
          <div className={`mb-4 px-4 py-2.5 rounded-2xl text-sm font-semibold flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-success/15 text-emerald-700 border border-success/30'
              : 'bg-error/10 text-error border border-error/30'
          }`}>
            {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {message.text}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="anime-btn anime-btn-primary"
        >
          <Save className="w-4 h-4" />
          {saving ? '保存中...' : '保存配置'}
        </button>
      </div>

      {/* 历史配置 */}
      <div className="anime-card overflow-hidden">
        <div className="px-4 py-3 border-b-2 border-dashed border-cream-300 bg-gradient-to-r from-cream-50 to-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent-500" />
          <h2 className="font-bold text-ink-500">已配置的时间窗</h2>
        </div>
        {allSettings.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-3 animate-bounce-soft">⏰</div>
            <p className="font-semibold text-ink-400">暂无配置记录</p>
          </div>
        ) : (
          <div className="divide-y divide-cream-200">
            {allSettings.map((s) => (
              <div key={s.id} className="px-4 py-3 flex items-center justify-between hover:bg-cream-50 transition-colors">
                <div>
                  <div className="font-bold text-ink-500">{s.date}</div>
                  <div className="text-xs text-ink-300 mt-0.5 flex items-center gap-2">
                    <span className="anime-badge bg-primary-50 text-primary-600 border border-primary-200">
                      {s.start_time.slice(0, 5)}
                    </span>
                    <span className="text-ink-200">→</span>
                    <span className="anime-badge bg-accent-50 text-accent-500 border border-accent-200">
                      {s.end_time.slice(0, 5)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setDate(s.date)}
                  className="anime-btn anime-btn-secondary"
                  style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}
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
