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
    <div data-node-id="b5de04c2-8739-11f1-ab84-c2e530dc194e">
      <div className="mb-6" data-node-id="b5de130e-8739-11f1-ab84-c2e530dc194e">
        <h1 className="text-2xl font-black gradient-text-primary mb-1 flex items-center gap-2" data-node-id="b5ddfb6c-8739-11f1-ab84-c2e530dc194e">
          <SettingsIcon className="w-6 h-6 text-primary-500"  data-node-id="b5de054e-8739-11f1-ab84-c2e530dc194e"/>
          配置中心
        </h1>
        <p className="text-sm text-ink-300" data-node-id="b5de01c0-8739-11f1-ab84-c2e530dc194e">管理每日订餐时间窗配置 ⚙️</p>
      </div>

      {/* 当前配置 */}
      <div className="anime-card p-6 mb-6" data-node-id="b5de05f8-8739-11f1-ab84-c2e530dc194e">
        <div className="flex items-center gap-2 mb-4" data-node-id="b5de068e-8739-11f1-ab84-c2e530dc194e">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center shadow-pop" data-node-id="b5de0ce2-8739-11f1-ab84-c2e530dc194e">
            <Clock className="w-5 h-5 text-white"  data-node-id="b5de0f76-8739-11f1-ab84-c2e530dc194e"/>
          </div>
          <div data-node-id="b5de100c-8739-11f1-ab84-c2e530dc194e">
            <h2 className="font-bold text-ink-500" data-node-id="b5de0d78-8739-11f1-ab84-c2e530dc194e">订餐时间窗</h2>
            <p className="text-xs text-ink-300" data-node-id="b5de1098-8739-11f1-ab84-c2e530dc194e">设置当天允许下单的时段</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4" data-node-id="b5de095e-8739-11f1-ab84-c2e530dc194e">
          <div data-node-id="b5de0404-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1" data-node-id="b5de0dfa-8739-11f1-ab84-c2e530dc194e">目标日期</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="anime-input"
             data-node-id="b5de1124-8739-11f1-ab84-c2e530dc194e"/>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4" data-node-id="b5de0724-8739-11f1-ab84-c2e530dc194e">
          <div data-node-id="b5de07ba-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1" data-node-id="b5de13ae-8739-11f1-ab84-c2e530dc194e">开始时间</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="anime-input"
             data-node-id="b5de1660-8739-11f1-ab84-c2e530dc194e"/>
          </div>
          <div data-node-id="b5de0a1c-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1" data-node-id="b5ddfcac-8739-11f1-ab84-c2e530dc194e">截止时间</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="anime-input"
             data-node-id="b5de024c-8739-11f1-ab84-c2e530dc194e"/>
          </div>
        </div>

        {message && (
          <div className={`mb-4 px-4 py-2.5 rounded-2xl text-sm font-semibold flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-success/15 text-emerald-700 border border-success/30'
              : 'bg-error/10 text-error border border-error/30'
          }`} data-node-id="b5ddfd6a-8739-11f1-ab84-c2e530dc194e">
            {message.type === 'success' ? <Check className="w-4 h-4"  data-node-id="b5de1430-8739-11f1-ab84-c2e530dc194e"/> : <AlertCircle className="w-4 h-4"  data-node-id="b5de0e7c-8739-11f1-ab84-c2e530dc194e"/>}
            {message.text}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="anime-btn anime-btn-primary"
         data-node-id="b5de11d8-8739-11f1-ab84-c2e530dc194e">
          <Save className="w-4 h-4"  data-node-id="b5de14a8-8739-11f1-ab84-c2e530dc194e"/>
          {saving ? '保存中...' : '保存配置'}
        </button>
      </div>

      {/* 历史配置 */}
      <div className="anime-card overflow-hidden" data-node-id="b5de1714-8739-11f1-ab84-c2e530dc194e">
        <div className="px-4 py-3 border-b-2 border-dashed border-cream-300 bg-gradient-to-r from-cream-50 to-white flex items-center gap-2" data-node-id="b5ddfe1e-8739-11f1-ab84-c2e530dc194e">
          <Sparkles className="w-5 h-5 text-accent-500"  data-node-id="b5ddfeb4-8739-11f1-ab84-c2e530dc194e"/>
          <h2 className="font-bold text-ink-500" data-node-id="b5de02e2-8739-11f1-ab84-c2e530dc194e">已配置的时间窗</h2>
        </div>
        {allSettings.length === 0 ? (
          <div className="text-center py-12" data-node-id="b5de153e-8739-11f1-ab84-c2e530dc194e">
            <div className="text-5xl mb-3 animate-bounce-soft" data-node-id="b5de0846-8739-11f1-ab84-c2e530dc194e">⏰</div>
            <p className="font-semibold text-ink-400" data-node-id="b5de0aa8-8739-11f1-ab84-c2e530dc194e">暂无配置记录</p>
          </div>
        ) : (
          <div className="divide-y divide-cream-200" data-node-id="b5de15d4-8739-11f1-ab84-c2e530dc194e">
            {allSettings.map((s) => (
              <div key={s.id} className="px-4 py-3 flex items-center justify-between hover:bg-cream-50 transition-colors" data-node-id="b5de008a-8739-11f1-ab84-c2e530dc194e">
                <div data-node-id="b5de08d2-8739-11f1-ab84-c2e530dc194e">
                  <div className="font-bold text-ink-500" data-node-id="b5de012a-8739-11f1-ab84-c2e530dc194e">{s.date}</div>
                  <div className="text-xs text-ink-300 mt-0.5 flex items-center gap-2" data-node-id="b5de0378-8739-11f1-ab84-c2e530dc194e">
                    <span className="anime-badge bg-primary-50 text-primary-600 border border-primary-200" data-node-id="b5de0efe-8739-11f1-ab84-c2e530dc194e">
                      {s.start_time.slice(0, 5)}
                    </span>
                    <span className="text-ink-200" data-node-id="b5de126e-8739-11f1-ab84-c2e530dc194e">→</span>
                    <span className="anime-badge bg-accent-50 text-accent-500 border border-accent-200" data-node-id="b5de0b48-8739-11f1-ab84-c2e530dc194e">
                      {s.end_time.slice(0, 5)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setDate(s.date)}
                  className="anime-btn anime-btn-secondary"
                  style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}
                 data-node-id="b5de0bde-8739-11f1-ab84-c2e530dc194e">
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
