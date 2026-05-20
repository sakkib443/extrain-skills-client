'use client';

import React, { useState, useEffect } from 'react';
import {
  FiPlus, FiEdit2, FiTrash2, FiLoader, FiCalendar,
  FiVideo, FiClock, FiMapPin, FiUsers, FiSearch, FiLink,
  FiX, FiCheckCircle, FiUpload,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';

export default function AdminClassesPage() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState(null);

  const [form, setForm] = useState({
    title: '', topic: '', date: '', startTime: '', endTime: '',
    type: 'live', meetingLink: '', meetingPlatform: 'zoom',
    venue: '', batchId: '', courseId: '', mentorId: '', notes: '',
  });

  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [mentors, setMentors] = useState([]);

  useEffect(() => {
    loadClasses();
    loadDropdowns();
  }, []);

  const loadClasses = async () => {
    setLoading(true);
    try {
      const [classRes, statsRes] = await Promise.all([
        fetch(`${API}/classes/all`, { headers: { Authorization: `Bearer ${getToken()}` } }),
        fetch(`${API}/classes/stats`, { headers: { Authorization: `Bearer ${getToken()}` } }),
      ]);
      const classData = await classRes.json();
      const statsData = await statsRes.json();
      setClasses(classData.success ? classData.classes || [] : []);
      setStats(statsData.success ? statsData.data : null);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const loadDropdowns = async () => {
    try {
      const [bRes, cRes, mRes] = await Promise.all([
        fetch(`${API}/batch`, { headers: { Authorization: `Bearer ${getToken()}` } }),
        fetch(`${API}/courses?status=all`, { headers: { Authorization: `Bearer ${getToken()}` } }),
        fetch(`${API}/mentors`),
      ]);
      const bData = await bRes.json();
      const cData = await cRes.json();
      const mData = await mRes.json();
      setBatches(bData.data || bData || []);
      setCourses(cData.data || cData || []);
      setMentors(mData.data || mData || []);
    } catch (e) { console.error(e); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editing ? `${API}/classes/${editing._id}` : `${API}/classes`;
      const method = editing ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setShowModal(false);
        setEditing(null);
        resetForm();
        loadClasses();
      } else { alert(data.message); }
    } catch { alert('Error saving class'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this class?')) return;
    await fetch(`${API}/classes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    loadClasses();
  };

  const handleStatusChange = async (id, status) => {
    await fetch(`${API}/classes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ status }),
    });
    loadClasses();
  };

  const resetForm = () => setForm({
    title: '', topic: '', date: '', startTime: '', endTime: '',
    type: 'live', meetingLink: '', meetingPlatform: 'zoom',
    venue: '', batchId: '', courseId: '', mentorId: '', notes: '',
  });

  const openEdit = (cls) => {
    setEditing(cls);
    setForm({
      title: cls.title || '', topic: cls.topic || '',
      date: cls.date ? new Date(cls.date).toISOString().split('T')[0] : '',
      startTime: cls.startTime || '', endTime: cls.endTime || '',
      type: cls.type || 'live',
      meetingLink: cls.meetingLink || '', meetingPlatform: cls.meetingPlatform || 'zoom',
      venue: cls.venue || '',
      batchId: cls.batchId?._id || cls.batchId || '',
      courseId: cls.courseId?._id || cls.courseId || '',
      mentorId: cls.mentorId?._id || cls.mentorId || '',
      notes: cls.notes || '',
    });
    setShowModal(true);
  };

  const filtered = classes.filter(c => {
    if (filter !== 'all' && c.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return c.title?.toLowerCase().includes(q) || c.topic?.toLowerCase().includes(q);
    }
    return true;
  });

  const getStatusColor = (s) => {
    switch (s) {
      case 'scheduled': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'ongoing': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'completed': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'cancelled': return 'bg-red-50 text-red-600 border-red-200';
      default: return 'bg-slate-50 text-slate-500';
    }
  };

  if (loading) {
    return (
      <div className="p-6 min-h-screen bg-slate-50 flex items-center justify-center">
        <FiLoader className="animate-spin text-[#41bfb8]" size={30} />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 outfit">Class Schedule</h1>
          <p className="text-slate-500 mt-1">Manage live classes, recordings, and schedules</p>
        </div>
        <button
          onClick={() => { resetForm(); setEditing(null); setShowModal(true); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white rounded-xl font-bold text-sm hover:shadow-lg transition-all"
        >
          <FiPlus /> New Class
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, icon: FiCalendar, color: 'text-[#41bfb8]', bg: 'bg-teal-50' },
            { label: 'Scheduled', value: stats.scheduled, icon: FiClock, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Completed', value: stats.completed, icon: FiCheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Cancelled', value: stats.cancelled, icon: FiX, color: 'text-red-500', bg: 'bg-red-50' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <s.icon className={s.color} size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">{s.label}</p>
                  <p className="text-xl font-bold text-slate-900">{s.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 mb-6 shadow-sm">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-2.5 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or topic..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-[#41bfb8]/20 focus:border-[#41bfb8] outline-none"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {['all', 'scheduled', 'ongoing', 'completed', 'cancelled'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${filter === f ? 'bg-white shadow-sm text-[#41bfb8]' : 'text-slate-500'}`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Class List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
            <FiCalendar className="mx-auto text-4xl text-slate-300 mb-4" />
            <h3 className="text-lg font-bold text-slate-700">No classes found</h3>
          </div>
        ) : (
          filtered.map(cls => (
            <div key={cls._id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:border-[#41bfb8]/30 transition">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-bold text-slate-800">{cls.title}</h3>
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full border ${getStatusColor(cls.status)}`}>
                      {cls.status}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-500 rounded-full">
                      {cls.type}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mb-2">{cls.topic}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <FiCalendar size={12} />
                      {new Date(cls.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiClock size={12} />
                      {cls.startTime} - {cls.endTime}
                    </span>
                    {cls.meetingLink && (
                      <a href={cls.meetingLink} target="_blank" rel="noopener" className="flex items-center gap-1 text-[#41bfb8] hover:underline">
                        <FiLink size={12} /> {cls.meetingPlatform || 'Join'}
                      </a>
                    )}
                    {cls.venue && (
                      <span className="flex items-center gap-1">
                        <FiMapPin size={12} /> {cls.venue}
                      </span>
                    )}
                    {cls.batchId && (
                      <span className="flex items-center gap-1 font-medium">
                        <FiUsers size={12} /> {cls.batchId.id || cls.batchId.courseName || 'Batch'}
                      </span>
                    )}
                    {((cls.recordings?.length > 0) || cls.recordingUrl) && (
                      <span className="flex items-center gap-1 text-emerald-600">
                        <FiVideo size={12} />
                        {cls.recordings?.length > 1
                          ? `${cls.recordings.length} Recordings`
                          : 'Recording Available'}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={cls.status}
                    onChange={(e) => handleStatusChange(cls._id, e.target.value)}
                    className="text-xs py-1 px-2 border rounded-lg outline-none"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button onClick={() => openEdit(cls)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg">
                    <FiEdit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(cls._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-lg font-bold text-slate-800">{editing ? 'Edit Class' : 'New Class'}</h2>
              <button onClick={() => { setShowModal(false); setEditing(null); }} className="text-slate-400 hover:text-slate-600">
                <FiX size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Title*</label>
                  <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required
                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-[#41bfb8]" placeholder="Class 1: Introduction" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Type</label>
                  <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none">
                    <option value="live">Live</option>
                    <option value="offline">Offline</option>
                    <option value="recorded">Recorded</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Topic*</label>
                <input value={form.topic} onChange={e => setForm({...form, topic: e.target.value})} required
                  className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-[#41bfb8]" placeholder="JavaScript Fundamentals" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Date*</label>
                  <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required
                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-[#41bfb8]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Start Time*</label>
                  <input type="time" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} required
                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-[#41bfb8]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">End Time*</label>
                  <input type="time" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} required
                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-[#41bfb8]" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Batch*</label>
                  <select value={form.batchId} onChange={e => setForm({...form, batchId: e.target.value})} required
                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none">
                    <option value="">Select Batch</option>
                    {batches.map(b => <option key={b._id} value={b._id}>{b.id} - {b.courseName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Course*</label>
                  <select value={form.courseId} onChange={e => setForm({...form, courseId: e.target.value})} required
                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none">
                    <option value="">Select Course</option>
                    {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Mentor*</label>
                  <select value={form.mentorId} onChange={e => setForm({...form, mentorId: e.target.value})} required
                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none">
                    <option value="">Select Mentor</option>
                    {mentors.map(m => <option key={m._id} value={m._id}>{m.name || m.firstName}</option>)}
                  </select>
                </div>
              </div>
              {form.type === 'live' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Meeting Platform</label>
                    <select value={form.meetingPlatform} onChange={e => setForm({...form, meetingPlatform: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg text-sm outline-none">
                      <option value="zoom">Zoom</option>
                      <option value="meet">Google Meet</option>
                      <option value="teams">Microsoft Teams</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Meeting Link</label>
                    <input value={form.meetingLink} onChange={e => setForm({...form, meetingLink: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-[#41bfb8]" placeholder="https://zoom.us/..." />
                  </div>
                </div>
              )}
              {form.type === 'offline' && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Venue / Room</label>
                  <input value={form.venue} onChange={e => setForm({...form, venue: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-[#41bfb8]" placeholder="Room 201, Floor 2" />
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Notes</label>
                <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2}
                  className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-[#41bfb8] resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowModal(false); setEditing(null); }}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white rounded-xl text-sm font-bold hover:shadow-lg transition">
                  {editing ? 'Update Class' : 'Create Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
