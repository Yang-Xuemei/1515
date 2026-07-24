import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth-context';
import { UtensilsCrossed, Phone, Lock, Loader2, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await signIn({ phone, password });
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
    <div className="min-h-screen w-full flex items-center justify-center bg-cream-100 px-4 py-8 relative overflow-hidden" data-node-id="8b7b5884-8738-11f1-8c0f-c2e530dc194e">
      {/* 装饰性背景元素 */}
      <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-primary-200 opacity-30 blur-3xl"  data-node-id="8b7b4f60-8738-11f1-8c0f-c2e530dc194e"/>
      <div className="absolute bottom-20 right-10 w-40 h-40 rounded-full bg-secondary-200 opacity-40 blur-3xl"  data-node-id="8b7b5906-8738-11f1-8c0f-c2e530dc194e"/>
      <div className="absolute top-1/2 left-1/4 w-24 h-24 rounded-full bg-accent-200 opacity-30 blur-2xl"  data-node-id="8b7b5aaa-8738-11f1-8c0f-c2e530dc194e"/>

      <div className="w-full max-w-md relative z-10 animate-pop" data-node-id="8b7b5a28-8738-11f1-8c0f-c2e530dc194e">
        {/* Logo 区域 */}
        <div className="text-center mb-8" data-node-id="8b7b488a-8738-11f1-8c0f-c2e530dc194e">
          <div className="inline-block relative" data-node-id="8b7b4bb4-8738-11f1-8c0f-c2e530dc194e">
            <div className="absolute inset-0 rounded-[32px] bg-gradient-to-br from-primary-300 to-accent-300 blur-xl opacity-60"  data-node-id="8b7b4c36-8738-11f1-8c0f-c2e530dc194e"/>
            <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-[32px] bg-gradient-to-br from-primary-400 to-accent-400 shadow-pop mb-4 animate-bounce-soft" data-node-id="8b7b4fec-8738-11f1-8c0f-c2e530dc194e">
              <UtensilsCrossed className="w-10 h-10 text-white"  data-node-id="8b7b5b2c-8738-11f1-8c0f-c2e530dc194e"/>
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-secondary-400 flex items-center justify-center shadow-pop" data-node-id="8b7b5064-8738-11f1-8c0f-c2e530dc194e">
              <Sparkles className="w-3 h-3 text-white"  data-node-id="8b7b56ea-8738-11f1-8c0f-c2e530dc194e"/>
            </div>
          </div>
          <h1 className="text-3xl font-black gradient-text-primary mb-1" data-node-id="8b7b50e6-8738-11f1-8c0f-c2e530dc194e">企业订餐</h1>
          <p className="text-sm text-ink-300 flex items-center justify-center gap-1" data-node-id="8b7b517c-8738-11f1-8c0f-c2e530dc194e">
            <span data-node-id="8b7b5c44-8738-11f1-8c0f-c2e530dc194e">🍱</span> 登录开启今日美味 <span data-node-id="8b7b5bb8-8738-11f1-8c0f-c2e530dc194e">✨</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="anime-card p-6 sm:p-8 space-y-4 animate-pop" data-node-id="8b7b5eec-8738-11f1-8c0f-c2e530dc194e">
          {error && (
            <div className="px-4 py-3 rounded-2xl bg-error/10 border border-error/30 text-sm text-error font-semibold flex items-center gap-2" data-node-id="8b7b4ccc-8738-11f1-8c0f-c2e530dc194e">
              <span data-node-id="8b7b5cc6-8738-11f1-8c0f-c2e530dc194e">⚠️</span> {error}
            </div>
          )}

          <div data-node-id="8b7b5f8c-8738-11f1-8c0f-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1.5" data-node-id="8b7b5d48-8738-11f1-8c0f-c2e530dc194e">手机号</label>
            <div className="relative" data-node-id="8b7b6018-8738-11f1-8c0f-c2e530dc194e">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center" data-node-id="8b7b4678-8738-11f1-8c0f-c2e530dc194e">
                <Phone className="w-4 h-4 text-primary-500"  data-node-id="8b7b51f4-8738-11f1-8c0f-c2e530dc194e"/>
              </div>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="请输入 11 位手机号"
                maxLength={11}
                required
                className="anime-input pl-14"
               data-node-id="8b7b4948-8738-11f1-8c0f-c2e530dc194e"/>
            </div>
          </div>

          <div data-node-id="8b7b4d80-8738-11f1-8c0f-c2e530dc194e">
            <label className="block text-sm font-bold text-ink-500 mb-1.5" data-node-id="8b7b47ae-8738-11f1-8c0f-c2e530dc194e">密码</label>
            <div className="relative" data-node-id="8b7b49f2-8738-11f1-8c0f-c2e530dc194e">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-accent-50 flex items-center justify-center" data-node-id="8b7b4e0c-8738-11f1-8c0f-c2e530dc194e">
                <Lock className="w-4 h-4 text-accent-500"  data-node-id="8b7b4a92-8738-11f1-8c0f-c2e530dc194e"/>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
                minLength={6}
                required
                className="anime-input pl-14"
               data-node-id="8b7b5294-8738-11f1-8c0f-c2e530dc194e"/>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="anime-btn anime-btn-primary w-full py-3"
           data-node-id="8b7b5334-8738-11f1-8c0f-c2e530dc194e">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin"  data-node-id="8b7b5dca-8738-11f1-8c0f-c2e530dc194e"/>
                登录中...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4"  data-node-id="8b7b5e42-8738-11f1-8c0f-c2e530dc194e"/>
                立即登录
              </>
            )}
          </button>

          <div className="text-center text-sm pt-2" data-node-id="8b7b4b28-8738-11f1-8c0f-c2e530dc194e">
            <span className="text-ink-300" data-node-id="8b7b4eca-8738-11f1-8c0f-c2e530dc194e">还没有账号？</span>{' '}
            <Link to="/register" className="text-primary-500 hover:text-primary-600 font-bold" data-node-id="8b7b60a4-8738-11f1-8c0f-c2e530dc194e">
              立即注册 ✨
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
