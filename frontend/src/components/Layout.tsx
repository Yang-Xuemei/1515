import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth-context';
import {
  UtensilsCrossed,
  ClipboardList,
  ChefHat,
  CalendarDays,
  Settings,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Sparkles,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { profile, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const userLinks = [
    { to: '/menu', label: '点餐', icon: UtensilsCrossed },
    { to: '/my-orders', label: '订单', icon: ClipboardList },
  ];

  const adminLinks = isAdmin
    ? [
        { to: '/admin/dishes', label: '菜品', icon: ChefHat },
        { to: '/admin/menu', label: '菜单', icon: CalendarDays },
        { to: '/admin/orders', label: '全部订单', icon: LayoutDashboard },
        { to: '/admin/summary', label: '汇总', icon: Sparkles },
        { to: '/admin/settings', label: '配置', icon: Settings },
      ]
    : [];

  const allNavLinks = [...userLinks, ...adminLinks];

  return (
    <div className="min-h-screen w-full bg-cream-100 relative" data-node-id="8b6eb7be-8738-11f1-8c0f-c2e530dc194e">
      {/* 桌面端顶部栏 */}
      <header className="hidden lg:flex sticky top-0 z-30 items-center justify-between px-6 py-3 bg-white/80 backdrop-blur-xl border-b border-cream-300" data-node-id="8b6ec77c-8738-11f1-8c0f-c2e530dc194e">
        <div className="flex items-center gap-3" data-node-id="8b6ec2cc-8738-11f1-8c0f-c2e530dc194e">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center shadow-pop" data-node-id="8b6ecc40-8738-11f1-8c0f-c2e530dc194e">
            <UtensilsCrossed className="w-5 h-5 text-white"  data-node-id="8b6ec812-8738-11f1-8c0f-c2e530dc194e"/>
          </div>
          <h1 className="text-lg font-bold gradient-text-primary" data-node-id="8b6ecfec-8738-11f1-8c0f-c2e530dc194e">企业订餐</h1>
        </div>

        <nav className="flex items-center gap-1" data-node-id="8b6ec89e-8738-11f1-8c0f-c2e530dc194e">
          {allNavLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-primary-500 text-white shadow-pop'
                    : 'text-ink-300 hover:bg-primary-50 hover:text-primary-600'
                }`
              }
             data-node-id="8b6ec358-8738-11f1-8c0f-c2e530dc194e">
              <link.icon className="w-4 h-4"  data-node-id="8b6ed41a-8738-11f1-8c0f-c2e530dc194e"/>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3" data-node-id="8b6ebc3c-8738-11f1-8c0f-c2e530dc194e">
          <div className="flex items-center gap-2" data-node-id="8b6eccd6-8738-11f1-8c0f-c2e530dc194e">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-300 to-accent-400 flex items-center justify-center text-white text-sm font-bold" data-node-id="8b6ec3ee-8738-11f1-8c0f-c2e530dc194e">
              {profile?.username?.slice(0, 1) || 'U'}
            </div>
            <div className="text-sm" data-node-id="8b6ec934-8738-11f1-8c0f-c2e530dc194e">
              <div className="font-semibold text-ink-500" data-node-id="8b6eb8f4-8738-11f1-8c0f-c2e530dc194e">{profile?.username}</div>
              <div className="text-xs text-ink-300" data-node-id="8b6ebcc8-8738-11f1-8c0f-c2e530dc194e">{profile?.department}</div>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="p-2 rounded-full hover:bg-primary-50 text-ink-300 hover:text-primary-600 transition-colors"
            title="退出登录"
           data-node-id="8b6ed0a0-8738-11f1-8c0f-c2e530dc194e">
            <LogOut className="w-4 h-4"  data-node-id="8b6ecad8-8738-11f1-8c0f-c2e530dc194e"/>
          </button>
        </div>
      </header>

      {/* 移动端顶部栏 */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-xl border-b border-cream-300" data-node-id="8b6ecd76-8738-11f1-8c0f-c2e530dc194e">
        <div className="flex items-center gap-2" data-node-id="8b6eb9b2-8738-11f1-8c0f-c2e530dc194e">
          <div className="w-8 h-8 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center shadow-pop" data-node-id="8b6ed4ba-8738-11f1-8c0f-c2e530dc194e">
            <UtensilsCrossed className="w-4 h-4 text-white"  data-node-id="8b6ed852-8738-11f1-8c0f-c2e530dc194e"/>
          </div>
          <h1 className="font-bold gradient-text-primary" data-node-id="8b6ed8fc-8738-11f1-8c0f-c2e530dc194e">企业订餐</h1>
        </div>
        <div className="flex items-center gap-2" data-node-id="8b6ebd68-8738-11f1-8c0f-c2e530dc194e">
          {isAdmin && (
            <span className="px-2 py-0.5 bg-accent-100 text-accent-500 rounded-full text-xs font-bold" data-node-id="8b6ec470-8738-11f1-8c0f-c2e530dc194e">
              ✦ 管理员
            </span>
          )}
          {isAdmin && (
            <button
              onClick={() => setDrawerOpen(true)}
              className="p-2 rounded-full hover:bg-primary-50 text-ink-300"
              aria-label="打开管理菜单"
             data-node-id="8b6ed56e-8738-11f1-8c0f-c2e530dc194e">
              <Menu className="w-5 h-5"  data-node-id="8b6eda96-8738-11f1-8c0f-c2e530dc194e"/>
            </button>
          )}
        </div>
      </header>

      {/* 主内容区 */}
      <main className="pb-24 lg:pb-6 pt-4 lg:pt-6 px-4 lg:px-8" data-node-id="8b6eba52-8738-11f1-8c0f-c2e530dc194e">
        <div className="max-w-6xl mx-auto" data-node-id="8b6ec10a-8738-11f1-8c0f-c2e530dc194e">{children}</div>
      </main>

      {/* 移动端底部导航 */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-xl border-t border-cream-300 shadow-[0_-4px_16px_rgba(255,107,53,0.08)]" data-node-id="8b6ed60e-8738-11f1-8c0f-c2e530dc194e">
        <div className="flex items-center justify-around px-2 py-2" data-node-id="8b6ecbaa-8738-11f1-8c0f-c2e530dc194e">
          {userLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-2xl min-w-[64px] transition-all ${
                  isActive
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-ink-300'
                }`
              }
             data-node-id="8b6ed69a-8738-11f1-8c0f-c2e530dc194e">
              {({ isActive }) => (
                <>
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-gradient-to-br from-primary-400 to-primary-500 text-white shadow-pop'
                        : 'bg-cream-100 text-ink-300'
                    }`}
                   data-node-id="8b6ed726-8738-11f1-8c0f-c2e530dc194e">
                    <link.icon className="w-5 h-5"  data-node-id="8b6ec1b4-8738-11f1-8c0f-c2e530dc194e"/>
                  </div>
                  <span className={`text-xs font-semibold ${isActive ? 'text-primary-600' : 'text-ink-300'}`} data-node-id="8b6ed97e-8738-11f1-8c0f-c2e530dc194e">
                    {link.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
          {isAdmin && (
            <button
              onClick={() => setDrawerOpen(true)}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-2xl min-w-[64px] text-accent-500"
             data-node-id="8b6ec510-8738-11f1-8c0f-c2e530dc194e">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent-300 to-accent-500 text-white flex items-center justify-center shadow-pop" data-node-id="8b6ebaf2-8738-11f1-8c0f-c2e530dc194e">
                <Sparkles className="w-5 h-5"  data-node-id="8b6ed2d0-8738-11f1-8c0f-c2e530dc194e"/>
              </div>
              <span className="text-xs font-semibold" data-node-id="8b6ebdfe-8738-11f1-8c0f-c2e530dc194e">管理</span>
            </button>
          )}
        </div>
      </nav>

      {/* 管理抽屉 (移动端) */}
      {drawerOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black/30 z-40 animate-pop"
            onClick={() => setDrawerOpen(false)}
           data-node-id="8b6ec59c-8738-11f1-8c0f-c2e530dc194e"/>
          <aside className="lg:hidden fixed right-0 inset-y-0 z-50 w-72 bg-cream-50 border-l border-cream-300 shadow-pop animate-pop overflow-y-auto anime-scrollbar" data-node-id="8b6ec9d4-8738-11f1-8c0f-c2e530dc194e">
            <div className="p-4" data-node-id="8b6ed37a-8738-11f1-8c0f-c2e530dc194e">
              <div className="flex items-center justify-between mb-4" data-node-id="8b6ec63c-8738-11f1-8c0f-c2e530dc194e">
                <h2 className="font-bold text-ink-500 flex items-center gap-2" data-node-id="8b6ebb9c-8738-11f1-8c0f-c2e530dc194e">
                  <Sparkles className="w-5 h-5 text-accent-500"  data-node-id="8b6ece34-8738-11f1-8c0f-c2e530dc194e"/>
                  管理功能
                </h2>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-full hover:bg-cream-200"
                  aria-label="关闭"
                 data-node-id="8b6ebf34-8738-11f1-8c0f-c2e530dc194e">
                  <X className="w-5 h-5"  data-node-id="8b6ec240-8738-11f1-8c0f-c2e530dc194e"/>
                </button>
              </div>

              {/* 用户卡片 */}
              <div className="anime-card p-4 mb-4" data-node-id="8b6eda14-8738-11f1-8c0f-c2e530dc194e">
                <div className="flex items-center gap-3" data-node-id="8b6ed19a-8738-11f1-8c0f-c2e530dc194e">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-300 to-accent-400 flex items-center justify-center text-white text-lg font-bold shadow-pop" data-node-id="8b6ececa-8738-11f1-8c0f-c2e530dc194e">
                    {profile?.username?.slice(0, 1) || 'U'}
                  </div>
                  <div className="flex-1 min-w-0" data-node-id="8b6ed23a-8738-11f1-8c0f-c2e530dc194e">
                    <div className="font-bold text-ink-500 truncate" data-node-id="8b6ec6d2-8738-11f1-8c0f-c2e530dc194e">{profile?.username}</div>
                    <div className="text-xs text-ink-300 truncate" data-node-id="8b6eca56-8738-11f1-8c0f-c2e530dc194e">{profile?.department}</div>
                  </div>
                </div>
              </div>

              {/* 管理链接 */}
              <nav className="space-y-1" data-node-id="8b6ebfd4-8738-11f1-8c0f-c2e530dc194e">
                {adminLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                        isActive
                          ? 'bg-primary-500 text-white shadow-pop'
                          : 'bg-white text-ink-400 hover:bg-primary-50 hover:text-primary-600 border border-cream-300'
                      }`
                    }
                   data-node-id="8b6ecf6a-8738-11f1-8c0f-c2e530dc194e">
                    <link.icon className="w-4 h-4"  data-node-id="8b6edb2c-8738-11f1-8c0f-c2e530dc194e"/>
                    {link.label}
                  </NavLink>
                ))}
              </nav>

              <button
                onClick={() => {
                  setDrawerOpen(false);
                  handleSignOut();
                }}
                className="mt-4 flex items-center justify-center gap-2 w-full px-4 py-3 rounded-2xl bg-white text-error border border-cream-300 text-sm font-semibold hover:bg-cream-100 transition-colors"
               data-node-id="8b6ec06a-8738-11f1-8c0f-c2e530dc194e">
                <LogOut className="w-4 h-4"  data-node-id="8b6ed7c6-8738-11f1-8c0f-c2e530dc194e"/>
                退出登录
              </button>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
