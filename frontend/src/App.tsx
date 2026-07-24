import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth-context';
import { ProtectedRoute } from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MenuPage from './pages/MenuPage';
import MyOrdersPage from './pages/MyOrdersPage';
import DishManagePage from './pages/DishManagePage';
import DailyMenuPage from './pages/DailyMenuPage';
import OrderManagePage from './pages/OrderManagePage';
import DailySummaryPage from './pages/DailySummaryPage';
import SettingsPage from './pages/SettingsPage';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" data-node-id="8b6b827e-8738-11f1-8c0f-c2e530dc194e">
        <div className="text-center" data-node-id="8b6b81ca-8738-11f1-8c0f-c2e530dc194e">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"  data-node-id="8b6b7ebe-8738-11f1-8c0f-c2e530dc194e"/>
          <div className="text-sm text-gray-500" data-node-id="8b6b810c-8738-11f1-8c0f-c2e530dc194e">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <Routes data-node-id="8b6b8aee-8738-11f1-8c0f-c2e530dc194e">
      <Route path="/login" element={user ? <Navigate to="/menu" replace  data-node-id="8b6b90d4-8738-11f1-8c0f-c2e530dc194e"/> : <LoginPage  data-node-id="8b6b8314-8738-11f1-8c0f-c2e530dc194e"/>}  data-node-id="8b6b9048-8738-11f1-8c0f-c2e530dc194e"/>
      <Route path="/register" element={user ? <Navigate to="/menu" replace  data-node-id="8b6b8bca-8738-11f1-8c0f-c2e530dc194e"/> : <RegisterPage  data-node-id="8b6b916a-8738-11f1-8c0f-c2e530dc194e"/>}  data-node-id="8b6b9336-8738-11f1-8c0f-c2e530dc194e"/>

      <Route
        path="/menu"
        element={
          <ProtectedRoute data-node-id="8b6b83be-8738-11f1-8c0f-c2e530dc194e">
            <MenuPage  data-node-id="8b6b862a-8738-11f1-8c0f-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="8b6b8472-8738-11f1-8c0f-c2e530dc194e"/>
      <Route
        path="/my-orders"
        element={
          <ProtectedRoute data-node-id="8b6b8c92-8738-11f1-8c0f-c2e530dc194e">
            <MyOrdersPage  data-node-id="8b6b94d0-8738-11f1-8c0f-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="8b6b86b6-8738-11f1-8c0f-c2e530dc194e"/>

      {/* Admin routes */}
      <Route
        path="/admin/dishes"
        element={
          <ProtectedRoute adminOnly data-node-id="8b6b8d64-8738-11f1-8c0f-c2e530dc194e">
            <DishManagePage  data-node-id="8b6b87ce-8738-11f1-8c0f-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="8b6b874c-8738-11f1-8c0f-c2e530dc194e"/>
      <Route
        path="/admin/menu"
        element={
          <ProtectedRoute adminOnly data-node-id="8b6b8508-8738-11f1-8c0f-c2e530dc194e">
            <DailyMenuPage  data-node-id="8b6b897c-8738-11f1-8c0f-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="8b6b91ec-8738-11f1-8c0f-c2e530dc194e"/>
      <Route
        path="/admin/orders"
        element={
          <ProtectedRoute adminOnly data-node-id="8b6b8030-8738-11f1-8c0f-c2e530dc194e">
            <OrderManagePage  data-node-id="8b6b8f26-8738-11f1-8c0f-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="8b6b93cc-8738-11f1-8c0f-c2e530dc194e"/>
      <Route
        path="/admin/summary"
        element={
          <ProtectedRoute adminOnly data-node-id="8b6b92b4-8738-11f1-8c0f-c2e530dc194e">
            <DailySummaryPage  data-node-id="8b6b8f9e-8738-11f1-8c0f-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="8b6b8594-8738-11f1-8c0f-c2e530dc194e"/>
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute adminOnly data-node-id="8b6b8df0-8738-11f1-8c0f-c2e530dc194e">
            <SettingsPage  data-node-id="8b6b944e-8738-11f1-8c0f-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="8b6b8864-8738-11f1-8c0f-c2e530dc194e"/>

      <Route path="*" element={<Navigate to={user ? '/menu' : '/login'} replace  data-node-id="8b6b8e90-8738-11f1-8c0f-c2e530dc194e"/>}  data-node-id="8b6b88f0-8738-11f1-8c0f-c2e530dc194e"/>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter data-node-id="8b6b9804-8738-11f1-8c0f-c2e530dc194e">
      <AuthProvider data-node-id="8b6b989a-8738-11f1-8c0f-c2e530dc194e">
        <AppRoutes  data-node-id="8b6b9912-8738-11f1-8c0f-c2e530dc194e"/>
      </AuthProvider>
    </BrowserRouter>
  );
}
