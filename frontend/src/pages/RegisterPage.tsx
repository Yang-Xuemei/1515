import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth-context';
import { UtensilsCrossed, Phone, Lock, User, Building2, Loader2, Sparkles, Crown } from 'lucide-react';

const DEPARTMENTS = [
  '技术部', '产品部', '设计部', '市场部', '销售部',
  '人力资源部', '财务部', '行政部', '运营部', '其他',
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [form, setForm] = useState({
    username: '',
    phone: '',
    department: '技术部',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    if (form.password.length < 6) {
      setError('密码长度至少为 6 位');
      return;
    }
    setLoading(true);
    try {
      const res = await signUp({
        username: form.username,
        phone: form.phone,
        department: form.department,
        password: form.password,
      });
      if (res.error) {
        setError(res.error);
      } else {
        navigate('/menu');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-cream-100 px-4 py-8 relative overflow-hidden" data-node-id="b5dc9aec-8739-11f1-ab84-c2e530dc194e">
      {/* 装饰性背景 */}
      <div className="absolute top-10 right-10 w-32 h-32 rounded-full bg-accent-200 opacity-40 blur-3xl"  data-node-id="b5dcae60-8739-11f1-ab84-c2e530dc194e"/>
      <div className="absolute bottom-20 left-10 w-40 h-40 rounded-full bg-secondary-200 opacity-40 blur-3xl"  data-node-id="b5dca44c-8739-11f1-ab84-c2e530dc194e"/>
      <div className="absolute top-1/3 right-1/4 w-24 h-24 rounded-full bg-primary-200 opacity-30 blur-2xl"  data-node-id="b5dca578-8739-11f1-ab84-c2e530dc194e"/>

      <div className="w-full max-w-md relative z-10 animate-pop" data-node-id="b5dcb8d8-8739-11f1-ab84-c2e530dc194e">
        {/* Logo */}
        <div className="text-center mb-6" data-node-id="b5dc9e7a-8739-11f1-ab84-c2e530dc194e">
          <div className="inline-block relative" data-node-id="b5dc9c68-8739-11f1-ab84-c2e530dc194e">
            <div className="absolute inset-0 rounded-[32px] bg-gradient-to-br from-primary-300 to-accent-300 blur-xl opacity-60"  data-node-id="b5dcb446-8739-11f1-ab84-c2e530dc194e"/>
            <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-[32px] bg-gradient-to-br from-primary-400 to-accent-400 shadow-pop mb-3" data-node-id="b5dcb964-8739-11f1-ab84-c2e530dc194e">
              <UtensilsCrossed className="w-10 h-10 text-white"  data-node-id="b5dc9f06-8739-11f1-ab84-c2e530dc194e"/>
            </div>
          </div>
          <h1 className="text-3xl font-black gradient-text-primary mb-1" data-node-id="b5dc9fa6-8739-11f1-ab84-c2e530dc194e">创建账号</h1>
          <p className="text-sm text-ink-300" data-node-id="b5dcaef6-8739-11f1-ab84-c2e530dc194e">✨ 开启美味订餐之旅 ✨</p>
        </div>

        <form onSubmit={handleSubmit} className="anime-card p-6 sm:p-8 space-y-3 animate-pop" data-node-id="b5dca654-8739-11f1-ab84-c2e530dc194e">
          {error && (
            <div className="px-4 py-3 rounded-2xl bg-error/10 border border-error/30 text-sm text-error font-semibold flex items-center gap-2" data-node-id="b5dcb4dc-8739-11f1-ab84-c2e530dc194e">
              <span data-node-id="b5dcb55e-8739-11f1-ab84-c2e530dc194e">⚠️</span> {error}
            </div>
          )}

          <div className="px-3 py-2.5 rounded-2xl bg-gradient-to-r from-primary-50 to-accent-50 border border-primary-200 text-xs text-primary-700 font-semibold flex items-center gap-2" data-node-id="b5dca136-8739-11f1-ab84-c2e530dc194e">
            <Crown className="w-4 h-4 text-primary-500"  data-node-id="b5dcb5d6-8739-11f1-ab84-c2e530dc194e"/>
            首位注册用户将自动成为管理员 ✦
          </div>

          <div data-node-id="b5dcb676-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1.5" data-node-id="b5dcb702-8739-11f1-ab84-c2e530dc194e">用户名</label>
            <div className="relative" data-node-id="b5dcb9f0-8739-11f1-ab84-c2e530dc194e">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center" data-node-id="b5dca956-8739-11f1-ab84-c2e530dc194e">
                <User className="w-4 h-4 text-primary-500"  data-node-id="b5dcb338-8739-11f1-ab84-c2e530dc194e"/>
              </div>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="给自己起个名字吧"
                required
                className="anime-input pl-14"
               data-node-id="b5dcafa0-8739-11f1-ab84-c2e530dc194e"/>
            </div>
          </div>

          <div data-node-id="b5dcba86-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1.5" data-node-id="b5dcb78e-8739-11f1-ab84-c2e530dc194e">手机号</label>
            <div className="relative" data-node-id="b5dcbb1c-8739-11f1-ab84-c2e530dc194e">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-secondary-50 flex items-center justify-center" data-node-id="b5dca9f6-8739-11f1-ab84-c2e530dc194e">
                <Phone className="w-4 h-4 text-secondary-500"  data-node-id="b5dca820-8739-11f1-ab84-c2e530dc194e"/>
              </div>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 11) })}
                placeholder="请输入 11 位手机号"
                maxLength={11}
                required
                className="anime-input pl-14"
               data-node-id="b5dcb040-8739-11f1-ab84-c2e530dc194e"/>
            </div>
          </div>

          <div data-node-id="b5dcaab4-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1.5" data-node-id="b5dcb810-8739-11f1-ab84-c2e530dc194e">所属部门</label>
            <div className="relative" data-node-id="b5dcbbb2-8739-11f1-ab84-c2e530dc194e">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-accent-50 flex items-center justify-center" data-node-id="b5dc9d26-8739-11f1-ab84-c2e530dc194e">
                <Building2 className="w-4 h-4 text-accent-500"  data-node-id="b5dca1c2-8739-11f1-ab84-c2e530dc194e"/>
              </div>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                required
                className="anime-input pl-14 appearance-none bg-white"
               data-node-id="b5dca28a-8739-11f1-ab84-c2e530dc194e">
                {DEPARTMENTS.map((d) => <option key={d} value={d} data-node-id="b5dcab86-8739-11f1-ab84-c2e530dc194e">{d}</option>)}
              </select>
            </div>
          </div>

          <div data-node-id="b5dcb0e0-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1.5" data-node-id="b5dcb3c4-8739-11f1-ab84-c2e530dc194e">密码</label>
            <div className="relative" data-node-id="b5dcbc52-8739-11f1-ab84-c2e530dc194e">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center" data-node-id="b5dca4d8-8739-11f1-ab84-c2e530dc194e">
                <Lock className="w-4 h-4 text-primary-500"  data-node-id="b5dca8a2-8739-11f1-ab84-c2e530dc194e"/>
              </div>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="至少 6 位"
                minLength={6}
                required
                className="anime-input pl-14"
               data-node-id="b5dca708-8739-11f1-ab84-c2e530dc194e"/>
            </div>
          </div>

          <div data-node-id="b5dcac26-8739-11f1-ab84-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1.5" data-node-id="b5dca794-8739-11f1-ab84-c2e530dc194e">确认密码</label>
            <div className="relative" data-node-id="b5dcbce8-8739-11f1-ab84-c2e530dc194e">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-accent-50 flex items-center justify-center" data-node-id="b5dcad16-8739-11f1-ab84-c2e530dc194e">
                <Lock className="w-4 h-4 text-accent-500"  data-node-id="b5dcb162-8739-11f1-ab84-c2e530dc194e"/>
              </div>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="再次输入密码"
                minLength={6}
                required
                className="anime-input pl-14"
               data-node-id="b5dcb20c-8739-11f1-ab84-c2e530dc194e"/>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="anime-btn anime-btn-primary w-full py-3 mt-2"
           data-node-id="b5dcb2ac-8739-11f1-ab84-c2e530dc194e">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin"  data-node-id="b5dc9dd0-8739-11f1-ab84-c2e530dc194e"/>
                注册中...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4"  data-node-id="b5dcbd6a-8739-11f1-ab84-c2e530dc194e"/>
                立即注册
              </>
            )}
          </button>

          <div className="text-center text-sm pt-1" data-node-id="b5dca32a-8739-11f1-ab84-c2e530dc194e">
            <span className="text-ink-300" data-node-id="b5dcadde-8739-11f1-ab84-c2e530dc194e">已有账号？</span>{' '}
            <Link to="/login" className="text-primary-500 hover:text-primary-600 font-bold" data-node-id="b5dca3c0-8739-11f1-ab84-c2e530dc194e">
              去登录 ✨
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
