import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth-context';
import { Layout } from './Layout';
import { Lock } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

export function ProtectedRoute({ children, adminOnly }: ProtectedRouteProps) {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-100" data-node-id="8b70a72c-8738-11f1-8c0f-c2e530dc194e">
        <div className="text-center" data-node-id="8b70b01e-8738-11f1-8c0f-c2e530dc194e">
          <div className="relative w-16 h-16 mx-auto mb-4" data-node-id="8b70a862-8738-11f1-8c0f-c2e530dc194e">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-300 to-accent-300 opacity-30 animate-pulse"  data-node-id="8b70a920-8738-11f1-8c0f-c2e530dc194e"/>
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 animate-spin"  data-node-id="8b70abfa-8738-11f1-8c0f-c2e530dc194e"/>
            <div className="absolute inset-0 flex items-center justify-center" data-node-id="8b70acae-8738-11f1-8c0f-c2e530dc194e">
              <span className="text-2xl" data-node-id="8b70ad3a-8738-11f1-8c0f-c2e530dc194e">🍱</span>
            </div>
          </div>
          <div className="text-sm font-semibold text-ink-300" data-node-id="8b70adda-8738-11f1-8c0f-c2e530dc194e">正在准备美味...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace  data-node-id="8b70a9c0-8738-11f1-8c0f-c2e530dc194e"/>;
  }

  if (adminOnly && !isAdmin) {
    return (
      <Layout data-node-id="8b70aa60-8738-11f1-8c0f-c2e530dc194e">
        <div className="text-center py-20 animate-pop" data-node-id="8b70af7e-8738-11f1-8c0f-c2e530dc194e">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-cream-200 mb-4" data-node-id="8b70aaec-8738-11f1-8c0f-c2e530dc194e">
            <Lock className="w-10 h-10 text-ink-200"  data-node-id="8b70b0a0-8738-11f1-8c0f-c2e530dc194e"/>
          </div>
          <h2 className="text-xl font-bold text-ink-500 mb-2" data-node-id="8b70ae66-8738-11f1-8c0f-c2e530dc194e">无权访问</h2>
          <p className="text-sm text-ink-300" data-node-id="8b70aee8-8738-11f1-8c0f-c2e530dc194e">该页面仅限管理员访问</p>
        </div>
      </Layout>
    );
  }

  return <Layout data-node-id="8b70ab78-8738-11f1-8c0f-c2e530dc194e">{children}</Layout>;
}
