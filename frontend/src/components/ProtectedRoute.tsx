import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth-context';
import { Layout } from './Layout';

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

export function ProtectedRoute({ children, adminOnly }: ProtectedRouteProps) {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <div className="text-sm text-gray-500">加载中...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <Layout>
        <div className="text-center py-20">
          <div className="text-4xl mb-3">🔒</div>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">无权访问</h2>
          <p className="text-sm text-gray-500">该页面仅限管理员访问</p>
        </div>
      </Layout>
    );
  }

  return <Layout>{children}</Layout>;
}
