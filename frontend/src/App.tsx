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
      <div className="min-h-screen flex items-center justify-center bg-gray-50" data-node-id="b5c19a1c-8739-11f1-ab84-c2e530dc194e">
        <div className="text-center" data-node-id="b5c1a6ba-8739-11f1-ab84-c2e530dc194e">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"  data-node-id="b5c19f62-8739-11f1-ab84-c2e530dc194e"/>
          <div className="text-sm text-gray-500" data-node-id="b5c1a3e0-8739-11f1-ab84-c2e530dc194e">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <Routes data-node-id="b5c19ea4-8739-11f1-ab84-c2e530dc194e">
      <Route path="/login" element={user ? <Navigate to="/menu" replace  data-node-id="b5c1a73c-8739-11f1-ab84-c2e530dc194e"/> : <LoginPage  data-node-id="b5c1a7f0-8739-11f1-ab84-c2e530dc194e"/>}  data-node-id="b5c1a020-8739-11f1-ab84-c2e530dc194e"/>
      <Route path="/register" element={user ? <Navigate to="/menu" replace  data-node-id="b5c1956c-8739-11f1-ab84-c2e530dc194e"/> : <RegisterPage  data-node-id="b5c1a8a4-8739-11f1-ab84-c2e530dc194e"/>}  data-node-id="b5c1a476-8739-11f1-ab84-c2e530dc194e"/>

      <Route
        path="/menu"
        element={
          <ProtectedRoute data-node-id="b5c196fc-8739-11f1-ab84-c2e530dc194e">
            <MenuPage  data-node-id="b5c1ab88-8739-11f1-ab84-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="b5c1a0de-8739-11f1-ab84-c2e530dc194e"/>
      <Route
        path="/my-orders"
        element={
          <ProtectedRoute data-node-id="b5c1aa3e-8739-11f1-ab84-c2e530dc194e">
            <MyOrdersPage  data-node-id="b5c1a58e-8739-11f1-ab84-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="b5c1a502-8739-11f1-ab84-c2e530dc194e"/>

      {/* Admin routes */}
      <Route
        path="/admin/dishes"
        element={
          <ProtectedRoute adminOnly data-node-id="b5c1a976-8739-11f1-ab84-c2e530dc194e">
            <DishManagePage  data-node-id="b5c1ad22-8739-11f1-ab84-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="b5c1ac64-8739-11f1-ab84-c2e530dc194e"/>
      <Route
        path="/admin/menu"
        element={
          <ProtectedRoute adminOnly data-node-id="b5c19ada-8739-11f1-ab84-c2e530dc194e">
            <DailyMenuPage  data-node-id="b5c1adea-8739-11f1-ab84-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="b5c1a16a-8739-11f1-ab84-c2e530dc194e"/>
      <Route
        path="/admin/orders"
        element={
          <ProtectedRoute adminOnly data-node-id="b5c197ba-8739-11f1-ab84-c2e530dc194e">
            <OrderManagePage  data-node-id="b5c19850-8739-11f1-ab84-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="b5c1a610-8739-11f1-ab84-c2e530dc194e"/>
      <Route
        path="/admin/summary"
        element={
          <ProtectedRoute adminOnly data-node-id="b5c1a20a-8739-11f1-ab84-c2e530dc194e">
            <DailySummaryPage  data-node-id="b5c198dc-8739-11f1-ab84-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="b5c19bac-8739-11f1-ab84-c2e530dc194e"/>
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute adminOnly data-node-id="b5c1a2a0-8739-11f1-ab84-c2e530dc194e">
            <SettingsPage  data-node-id="b5c19972-8739-11f1-ab84-c2e530dc194e"/>
          </ProtectedRoute>
        }
       data-node-id="b5c19c60-8739-11f1-ab84-c2e530dc194e"/>

      <Route path="*" element={<Navigate to={user ? '/menu' : '/login'} replace  data-node-id="b5c1a340-8739-11f1-ab84-c2e530dc194e"/>}  data-node-id="b5c19d1e-8739-11f1-ab84-c2e530dc194e"/>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter data-node-id="b5c1b29a-8739-11f1-ab84-c2e530dc194e">
      <AuthProvider data-node-id="b5c1b434-8739-11f1-ab84-c2e530dc194e">
        <AppRoutes  data-node-id="b5c1b380-8739-11f1-ab84-c2e530dc194e"/>
      </AuthProvider>
    </BrowserRouter>
  );
}
