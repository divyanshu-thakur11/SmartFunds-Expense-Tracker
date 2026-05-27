import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

const Sidebar = ({ unreadCount = 0 }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-mark">
          <span className="logo-dot" />
          SmartFunds
        </div>
        <div className="logo-sub">Expense Tracker</div>
      </div>

      {/* Main nav */}
      <div className="nav-section">
        <span className="nav-label">Main</span>

        <NavLink to="/dashboard" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <span className="nav-icon">📊</span>
          Dashboard
        </NavLink>

        <NavLink to="/expenses" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <span className="nav-icon">💸</span>
          Expenses
        </NavLink>
      </div>

      {/* Admin-only nav */}
      {isAdmin && (
        <div className="nav-section">
          <span className="nav-label">Management</span>

          <NavLink to="/users" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <span className="nav-icon">👥</span>
            Team &amp; Leaders
          </NavLink>
        </div>
      )}

      {/* Account nav */}
      <div className="nav-section">
        <span className="nav-label">Account</span>

        <NavLink to="/notifications" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <span className="nav-icon">🔔</span>
          Notifications
          {unreadCount > 0 && <span className="nav-badge">{unreadCount}</span>}
        </NavLink>

        <NavLink to="/profile" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <span className="nav-icon">⚙️</span>
          My Profile
        </NavLink>
      </div>

      {/* User pill at bottom */}
      <div className="sidebar-bottom">
        <div className="user-pill">
          <Avatar name={user?.name} seed={user?._id} size="md" />
          <div className="user-pill-info">
            <div className="user-pill-name">{user?.name}</div>
            <div className="user-pill-role">{isAdmin ? 'Group Leader' : 'Member'}</div>
          </div>
          <button className="btn btn-ghost btn-xs" onClick={handleLogout}>
            Exit
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
