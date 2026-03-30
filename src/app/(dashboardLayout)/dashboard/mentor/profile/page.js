'use client';

import React, { useState, useEffect } from 'react';
import { FiUser, FiMail, FiPhone, FiSave, FiLoader, FiLock, FiCamera, FiBook, FiAward } from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function MentorProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mentor, setMentor] = useState(null);
  const [user, setUser] = useState(null);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const meRes = await fetch(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const meData = await meRes.json();
      if (meData.success) {
        setUser(meData.data);
        // Try to find mentor profile
        const mentorRes = await fetch(`${API}/mentors`, { headers: { Authorization: `Bearer ${token}` } });
        const mentorData = await mentorRes.json();
        const mentors = Array.isArray(mentorData) ? mentorData : (mentorData.data || []);
        const myMentor = mentors.find(m => {
          const uid = typeof m.userId === 'object' ? m.userId?._id : m.userId;
          return uid === meData.data?._id;
        });
        if (myMentor) setMentor(myMentor);
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg('❌ Passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwMsg('❌ Password must be at least 6 characters');
      return;
    }
    setSaving(true);
    setPwMsg('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setPwMsg('✅ Password changed successfully!');
        setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setPwMsg(`❌ ${data.message || 'Failed to change password'}`);
      }
    } catch (err) {
      setPwMsg('❌ Error changing password');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <FiLoader className="animate-spin text-teal-500" size={28} />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 outfit">My Profile</h1>
        <p className="text-sm text-slate-500 mt-0.5">View and manage your profile information</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Banner */}
        <div className="h-28 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] relative">
          <div className="absolute -bottom-10 left-6">
            <div className="w-20 h-20 rounded-full border-4 border-white bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg overflow-hidden">
              {mentor?.image ? (
                <img src={mentor.image} alt="" className="w-full h-full object-cover" />
              ) : (
                (user?.firstName?.charAt(0) || 'M')
              )}
            </div>
          </div>
        </div>
        <div className="pt-14 px-6 pb-6">
          <h2 className="text-xl font-bold text-slate-800">{mentor?.name || `${user?.firstName || ''} ${user?.lastName || ''}`}</h2>
          <p className="text-sm text-[#41bfb8] font-medium">{mentor?.designation || 'Mentor'}</p>

          {/* Info Grid */}
          <div className="grid md:grid-cols-2 gap-4 mt-5">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <FiMail className="text-[#41bfb8]" size={16} />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Email</p>
                <p className="text-sm text-slate-700">{user?.email || mentor?.email || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <FiPhone className="text-amber-500" size={16} />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Phone</p>
                <p className="text-sm text-slate-700">{user?.phoneNumber || mentor?.phone || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <FiBook className="text-violet-500" size={16} />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Subject</p>
                <p className="text-sm text-slate-700">{mentor?.subject || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <FiAward className="text-emerald-500" size={16} />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Experience</p>
                <p className="text-sm text-slate-700">{mentor?.training_experience?.years || '—'} years, {mentor?.training_experience?.students || '—'} students</p>
              </div>
            </div>
          </div>

          {/* Specializations */}
          {mentor?.specialized_area?.length > 0 && (
            <div className="mt-5">
              <p className="text-[10px] text-slate-400 uppercase font-bold mb-2">Specializations</p>
              <div className="flex flex-wrap gap-1.5">
                {mentor.specialized_area.map((s, i) => (
                  <span key={i} className="text-xs bg-teal-50 text-teal-700 px-2 py-1 rounded-md border border-teal-100 font-medium">{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Qualifications */}
          {mentor?.education_qualification?.length > 0 && (
            <div className="mt-4">
              <p className="text-[10px] text-slate-400 uppercase font-bold mb-2">Education</p>
              <div className="space-y-1">
                {mentor.education_qualification.map((eq, i) => (
                  <p key={i} className="text-xs text-slate-600 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-400" /> {eq}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
          <FiLock className="text-rose-500" size={15} />
          <h2 className="text-sm font-bold text-slate-700">Change Password</h2>
        </div>
        <form onSubmit={handlePasswordChange} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Current Password</label>
            <input type="password" value={pwForm.currentPassword} onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })} required
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none" />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">New Password</label>
              <input type="password" value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Confirm Password</label>
              <input type="password" value={pwForm.confirmPassword} onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })} required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none" />
            </div>
          </div>
          {pwMsg && <p className="text-sm font-medium">{pwMsg}</p>}
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-rose-500 text-white rounded-lg text-sm font-bold hover:bg-rose-600 disabled:opacity-50 transition">
            {saving ? <FiLoader className="animate-spin" size={14} /> : <FiLock size={14} />}
            {saving ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
