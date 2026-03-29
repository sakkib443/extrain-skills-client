'use client';

import React, { useState, useEffect, useRef } from 'react';
import { FiBell, FiCheck, FiCheckCircle, FiTrash2, FiX } from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';
const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` });

const typeIcons = {
  payment: '💳', enrollment: '🎉', class: '📅', exam: '📝',
  assignment: '📋', certificate: '🎓', system: '📢', reminder: '⏰',
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Poll unread count every 30s
  useEffect(() => {
    loadUnread();
    const interval = setInterval(loadUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadUnread = async () => {
    try {
      const res = await fetch(`${API}/notifications/unread-count`, { headers: headers() });
      const data = await res.json();
      if (data.success) setUnread(data.data.unread);
    } catch { }
  };

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/notifications/my?limit=15`, { headers: headers() });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data.notifications || []);
        setUnread(data.data.unread);
      }
    } catch { }
    finally { setLoading(false); }
  };

  const toggleOpen = () => {
    if (!open) loadNotifications();
    setOpen(!open);
  };

  const markRead = async (id) => {
    await fetch(`${API}/notifications/${id}/read`, { method: 'PATCH', headers: headers() });
    setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
    setUnread(Math.max(0, unread - 1));
  };

  const markAllRead = async () => {
    await fetch(`${API}/notifications/read-all`, { method: 'PATCH', headers: headers() });
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    setUnread(0);
  };

  const removeOne = async (id) => {
    await fetch(`${API}/notifications/${id}`, { method: 'DELETE', headers: headers() });
    setNotifications(notifications.filter(n => n._id !== id));
  };

  const timeAgo = (date) => {
    const now = new Date();
    const d = new Date(date);
    const diff = (now.getTime() - d.getTime()) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div className="relative" ref={ref}>
      {/* Bell Button */}
      <button onClick={toggleOpen} className="relative p-2 rounded-xl hover:bg-slate-100 transition">
        <FiBell size={20} className="text-slate-600" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b bg-slate-50">
            <h3 className="font-bold text-slate-800 text-sm">Notifications</h3>
            <div className="flex items-center gap-2">
              {unread > 0 && (
                <button onClick={markAllRead} className="text-[11px] text-[#41bfb8] font-bold hover:underline flex items-center gap-1">
                  <FiCheckCircle size={12} /> Mark all read
                </button>
              )}
              <button onClick={() => setOpen(false)}><FiX size={16} className="text-slate-400" /></button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-slate-400"><div className="animate-spin inline-block w-5 h-5 border-2 border-[#41bfb8] border-t-transparent rounded-full" /></div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center">
                <FiBell className="mx-auto text-3xl text-slate-300 mb-2" />
                <p className="text-sm text-slate-500">No notifications yet</p>
              </div>
            ) : (
              notifications.map(n => (
                <div key={n._id}
                  className={`px-4 py-3 border-b last:border-0 hover:bg-slate-50 transition cursor-pointer ${!n.isRead ? 'bg-teal-50/40' : ''}`}
                  onClick={() => { if (!n.isRead) markRead(n._id); if (n.link) window.location.href = n.link; }}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-lg mt-0.5">{typeIcons[n.type] || '🔔'}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm ${!n.isRead ? 'font-bold text-slate-900' : 'text-slate-700'}`}>{n.title}</p>
                        {!n.isRead && <span className="w-2 h-2 bg-[#41bfb8] rounded-full flex-shrink-0" />}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{timeAgo(n.createdAt)}</p>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); removeOne(n._id); }}
                      className="p-1 text-slate-400 hover:text-red-500 rounded"><FiTrash2 size={12} /></button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-2 border-t bg-slate-50 text-center">
              <a href="/dashboard/user/notifications" className="text-xs text-[#41bfb8] font-bold hover:underline">View All</a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
