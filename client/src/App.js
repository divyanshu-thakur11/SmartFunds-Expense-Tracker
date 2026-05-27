import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ExpensesPage from './pages/ExpensesPage';
import UsersPage from './pages/UsersPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import api from './utils/api';
import './App.css';

/* ── Authenticated shell with sidebar ── */
const AppShell = () => {
  const { user, isAdmin } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnread = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      setUnreadCount(res.data.unreadCount || 0);
    } catch (_) {}
  }, []);

  useEffect(() => {
    if (user) fetchUnread();
  }, [user, fetchUnread]);

  const pageTitles = {
    '/dashboard':     'Dashboard',
    '/expenses':      'Expenses',
    '/users':         'Team & Leaders',
    '/notifications': 'Notifications',
    '/profile':       'My Profile',
  };

  const currentTitle = pageTitles[window.location.pathname] || 'SmartFunds';

  return (
    <div className="app-layout">
      <Sidebar unreadCount={unreadCount} />

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-title">{currentTitle}</div>
          <div className="topbar-actions">
            {isAdmin && window.location.pathname === '/expenses' && null}
          </div>
        </div>

        <div className="page-content">
          <Routes>
            <Route path="/dashboard"     element={<Dashboard />} />
            <Route path="/expenses"      element={<ExpensesPage />} />
            <Route path="/users"         element={
              <ProtectedRoute adminOnly>
                <UsersPage />
              </ProtectedRoute>
            } />
            <Route path="/notifications" element={
              <NotificationsPage onUnreadChange={setUnreadCount} />
            } />
            <Route path="/profile"       element={<ProfilePage />} />
            <Route path="*"              element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

/* ── Root App ── */
const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
