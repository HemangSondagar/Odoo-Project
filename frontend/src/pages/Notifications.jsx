import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Notifications.css';

export default function NotificationCenter() {
  const { api, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [api]);

  const fetchNotifications = async () => {
    try {
      const [notifRes, countRes] = await Promise.all([
        api('/notifications'),
        api('/notifications/count/unread'),
      ]);
      
      if (!notifRes.ok || !countRes.ok) {
        throw new Error(`API error: ${notifRes.status || countRes.status}`);
      }
      
      const notifs = await notifRes.json();
      const count = await countRes.json();
      
      setNotifications(Array.isArray(notifs) ? notifs : []);
      setUnreadCount(count?.unread || 0);
      setError(null);
      setLoading(false);
    } catch (e) {
      console.error('Failed to fetch notifications:', e);
      setError('Failed to load notifications: ' + e.message);
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api(`/notifications/${id}/read`, { method: 'PATCH' });
      fetchNotifications();
    } catch (e) {
      toast.error('Failed to mark as read');
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api(`/notifications/${id}`, { method: 'DELETE' });
      fetchNotifications();
    } catch (e) {
      toast.error('Failed to delete notification');
    }
  };

  const markAllAsRead = async () => {
    try {
      await api('/notifications/all/mark-read', { method: 'PATCH' });
      fetchNotifications();
    } catch (e) {
      toast.error('Failed to mark all as read');
    }
  };

  const filtered = filter === 'all' 
    ? notifications 
    : filter === 'unread'
    ? notifications.filter(n => !n.read)
    : notifications.filter(n => n.type === filter);

  const typeColors = {
    alert: { bg: '#fee2e2', text: '#991b1b', icon: '🚨' },
    warning: { bg: '#fef3c7', text: '#92400e', icon: '⚠️' },
    success: { bg: '#d1fae5', text: '#065f46', icon: '✅' },
    info: { bg: '#dbeafe', text: '#0c4a6e', icon: 'ℹ️' },
  };

  if (loading) return (
    <div className="page-message" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '18px', marginBottom: '10px' }}>⏳ Loading notifications...</div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Fetching alerts and messages...</div>
    </div>
  );

  if (error) return (
    <div className="page-message error" style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div style={{ fontSize: '18px', marginBottom: '10px' }}>❌ {error}</div>
      <button onClick={() => window.location.reload()} style={{
        marginTop: '10px',
        padding: '8px 16px',
        backgroundColor: '#3b82f6',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
      }}>Retry</button>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="page-title">🔔 Notifications</h1>
      <p className="page-subtitle">Real-time alerts & updates</p>

      {/* Header Controls */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          gap: '12px',
          backgroundColor: 'var(--surface)',
          padding: '12px 16px',
          borderRadius: 'var(--radius)',
        }}
      >
        <div style={{ display: 'flex', gap: '8px' }}>
          {['all', 'unread', 'alert', 'warning', 'success', 'info'].map((f) => (
            <motion.button
              key={f}
              onClick={() => setFilter(f)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                padding: '6px 12px',
                backgroundColor: filter === f ? '#3b82f6' : '#f3f4f6',
                color: filter === f ? 'white' : 'inherit',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: '600',
                textTransform: 'capitalize',
                transition: 'all 0.2s',
              }}
            >
              {f === 'unread' ? `${f} (${unreadCount})` : f}
            </motion.button>
          ))}
        </div>
        {unreadCount > 0 && (
          <motion.button
            onClick={markAllAsRead}
            whileHover={{ scale: 1.05 }}
            style={{
              padding: '6px 12px',
              backgroundColor: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: '600',
            }}
          >
            Mark All as Read
          </motion.button>
        )}
      </motion.div>

      {/* Notifications List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <AnimatePresence>
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="page-message"
              style={{ textAlign: 'center', padding: '40px 20px' }}
            >
              📭 No notifications
            </motion.div>
          ) : (
            filtered.map((notif, idx) => {
              const typeStyle = typeColors[notif.type] || typeColors.info;
              return (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => !notif.read && markAsRead(notif.id)}
                  style={{
                    padding: '16px',
                    backgroundColor: typeStyle.bg,
                    borderLeft: `4px solid ${typeStyle.text}`,
                    borderRadius: '6px',
                    cursor: 'pointer',
                    opacity: notif.read ? 0.7 : 1,
                    transition: 'all 0.2s',
                  }}
                  whileHover={{
                    scale: 1.02,
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <div style={{ fontSize: '20px' }}>{typeStyle.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontWeight: '600',
                        color: typeStyle.text,
                        marginBottom: '4px',
                      }}>
                        {notif.title}
                        {!notif.read && <span style={{ marginLeft: '8px', display: 'inline-block', width: '8px', height: '8px', backgroundColor: '#ef4444', borderRadius: '50%' }} />}
                      </div>
                      <div style={{
                        fontSize: '13px',
                        color: typeStyle.text,
                        opacity: 0.8,
                      }}>
                        {notif.message}
                      </div>
                      <div style={{
                        fontSize: '11px',
                        color: typeStyle.text,
                        opacity: 0.6,
                        marginTop: '6px',
                      }}>
                        {new Date(notif.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <motion.button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notif.id);
                      }}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.8 }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '18px',
                        cursor: 'pointer',
                        color: typeStyle.text,
                      }}
                    >
                      ✕
                    </motion.button>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
