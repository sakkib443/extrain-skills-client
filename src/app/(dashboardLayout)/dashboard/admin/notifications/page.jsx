'use client';

import React, { useState } from 'react';
import { FiSend, FiUsers, FiBell, FiCheck } from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';
const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` });

export default function AdminNotificationsPage() {
  const [form, setForm] = useState({ title: '', message: '', type: 'system', role: 'student' });
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    setResult(null);
    try {
      const res = await fetch(`${API}/notifications/send`, {
        method: 'POST', headers: headers(),
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setResult({ success: true, message: data.message });
        setForm({ ...form, title: '', message: '' });
      } else setResult({ success: false, message: data.message });
    } catch { setResult({ success: false, message: 'Error' }); }
    finally { setSending(false); }
  };

  return (
    <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 outfit">Send Notification</h1>
        <p className="text-slate-500 mt-1">Broadcast notifications to users</p>
      </div>

      <div className="max-w-lg">
        <form onSubmit={handleSend} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          {/* Type */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">Notification Type</label>
            <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-[#41bfb8] outline-none">
              <option value="system">📢 System Announcement</option>
              <option value="reminder">⏰ Reminder</option>
              <option value="class">📅 Class Update</option>
              <option value="exam">📝 Exam Update</option>
              <option value="payment">💳 Payment Notice</option>
            </select>
          </div>

          {/* Target Role */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">Send To</label>
            <select value={form.role} onChange={e => setForm({...form, role: e.target.value})}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-[#41bfb8] outline-none">
              <option value="student">👨‍🎓 All Students</option>
              <option value="mentor">👨‍🏫 All Mentors</option>
              <option value="admin">👤 All Admins</option>
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">Title*</label>
            <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required
              placeholder="e.g. Important Announcement"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-[#41bfb8] outline-none" />
          </div>

          {/* Message */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">Message*</label>
            <textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} required
              placeholder="Write your notification message..."
              rows={4}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm resize-none focus:border-[#41bfb8] outline-none" />
          </div>

          {/* Result */}
          {result && (
            <div className={`p-3 rounded-xl text-sm font-bold ${result.success ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
              {result.success ? <FiCheck className="inline mr-1" /> : '⚠️'} {result.message}
            </div>
          )}

          {/* Submit */}
          <button type="submit" disabled={sending}
            className="w-full py-3 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-50">
            {sending ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Sending...</>
            ) : (
              <><FiSend size={16} /> Send Notification</>
            )}
          </button>
        </form>

        {/* Quick Actions */}
        <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-bold text-slate-800 mb-4">Quick Broadcast Templates</h3>
          <div className="space-y-2">
            {[
              { title: '📢 Platform Maintenance', msg: 'The platform will be under maintenance on Sunday from 2-4 AM. Sorry for any inconvenience.' },
              { title: '🎉 New Course Available', msg: 'A new course has been added to our catalog. Check it out and start learning today!' },
              { title: '⏰ Exam Reminder', msg: 'Reminder: Your upcoming exam is scheduled for next week. Make sure to prepare well!' },
              { title: '🎓 Certificate Distribution', msg: 'Certificates for completed courses are now ready. Check your certificates page.' },
            ].map((t, i) => (
              <button key={i} onClick={() => setForm({...form, title: t.title, message: t.msg})}
                className="w-full text-left px-3 py-2.5 rounded-xl border border-slate-200 hover:border-[#41bfb8] hover:bg-teal-50/30 transition text-sm">
                <span className="font-bold text-slate-700">{t.title}</span>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{t.msg}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
