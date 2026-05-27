import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';
import { timeAgo } from '../utils/helpers';

const NotificationsPage = ({ onUnreadChange }) => {
  const toast = useToast();
  const [notifs,  setNotifs]  = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setNotifs(res.data.notifications);
      onUnreadChange?.(res.data.unreadCount);
    } catch (_) {}
    setLoading(false);
  }, [onUnreadChange]);

  useEffect(() => { load(); }, [load]);

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/mark-all-read');
      setNotifs(prev => prev.map(n => ({ ...n, read: true })));
      onUnreadChange?.(0);
      toast.success('All notifications marked as read');
    } catch (_) {
      toast.error('Failed to update notifications');
    }
  };

  const deleteNotif = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifs(prev => prev.filter(n => n._id !== id));
    } catch (_) {}
  };

  const unread = notifs.filter(n => !n.read).length;

  if (loading) return <div className="loading-wrap"><div className="spinner" /><span>Loading notifications…</span></div>;

  const typeIcon = { assignment: '📋', reminder: '⏰', completion: '✅', general: '🔔' };

  return (
    <div className="fade-in">
      <div className="card">
        <div className="card-title">
          <div className="card-title-left">
            <span>Notifications</span>
            {unread > 0 && <span className="tag tag-red">{unread} new</span>}
          </div>
          {unread > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={markAllRead}>
              Mark all read
            </button>
          )}
        </div>

        {notifs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔔</div>
            <div className="empty-title">No notifications yet</div>
            <div className="empty-sub">You'll see expense assignments and reminders here</div>
          </div>
        ) : (
          <div className="notif-list">
            {notifs.map((n) => (
              <div key={n._id} className={`notif-item${n.read ? ' read' : ''}`}>
                <div className={`notif-dot${n.read ? ' read' : ''}`} />
                <div style={{ flex: 1 }}>
                  <div className="notif-message">
                    {typeIcon[n.type] || '🔔'} {n.message}
                  </div>
                  {n.relatedExpense && (
                    <div style={{ fontSize: 11.5, color: 'var(--accent2)', marginTop: 3 }}>
                      Re: {n.relatedExpense.title}
                    </div>
                  )}
                  <div className="notif-time">{timeAgo(n.createdAt)}</div>
                </div>
                <button
                  className="btn btn-ghost btn-xs"
                  style={{ flexShrink: 0 }}
                  onClick={() => deleteNotif(n._id)}
                  title="Dismiss"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
