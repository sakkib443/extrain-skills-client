'use client';

import React, { useState, useEffect } from 'react';
import {
  FiPlus, FiCheck, FiX, FiLoader, FiAward, FiSearch,
  FiTrash2, FiEdit2, FiEye, FiShield,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';
const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` });

export default function AdminCertificatesPage() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [stats, setStats] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    studentId: '', studentName: '', batchId: '', courseName: '',
    batchNumber: '', startDate: '', endDate: '',
  });

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [certRes, statRes] = await Promise.all([
        fetch(`${API}/certificates?status=all`, { headers: headers() }),
        fetch(`${API}/certificates/stats`, { headers: headers() }),
      ]);
      const certData = await certRes.json();
      const statData = await statRes.json();
      setCerts(certData.success ? certData.data || [] : []);
      if (statData.success) setStats(statData.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/certificates`, { method: 'POST', headers: headers(), body: JSON.stringify(form) });
    const data = await res.json();
    if (data.success) { setShowModal(false); loadAll(); } else alert(data.message);
  };

  const handleActivate = async (certId) => {
    await fetch(`${API}/certificates/${certId}/activate`, { method: 'PATCH', headers: headers() });
    loadAll();
  };

  const handleRevoke = async (certId) => {
    if (!confirm('Revoke this certificate?')) return;
    await fetch(`${API}/certificates/${certId}/revoke`, { method: 'PATCH', headers: headers() });
    loadAll();
  };

  const handleDelete = async (certId) => {
    if (!confirm('Delete?')) return;
    await fetch(`${API}/certificates/${certId}`, { method: 'DELETE', headers: headers() });
    loadAll();
  };

  const filtered = filter === 'all' ? certs : certs.filter(c => c.status === filter);

  const getStatusColor = (s) => {
    switch (s) {
      case 'pending': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'active': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'revoked': return 'bg-red-50 text-red-600 border-red-200';
      default: return 'bg-slate-50 text-slate-500';
    }
  };

  if (loading) return <div className="p-6 min-h-screen bg-slate-50 flex items-center justify-center"><FiLoader className="animate-spin text-[#41bfb8]" size={30} /></div>;

  return (
    <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-3xl font-bold text-slate-900 outfit">Certificates</h1></div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white rounded-xl font-bold text-sm"><FiPlus /> Issue Certificate</button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, color: 'text-slate-900', bg: 'bg-slate-50' },
            { label: 'Pending', value: stats.pending, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: 'Active', value: stats.active, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Revoked', value: stats.revoked, color: 'text-red-600', bg: 'bg-red-50' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border p-5 shadow-sm text-center">
              <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit mb-6">
        {['all', 'pending', 'active', 'revoked'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${filter === f ? 'bg-white shadow text-[#41bfb8]' : 'text-slate-500'}`}>
            {f.charAt(0).toUpperCase() + f.slice(1)} {f === 'pending' && stats?.pending > 0 ? `(${stats.pending})` : ''}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border p-16 text-center"><FiAward className="mx-auto text-4xl text-slate-300 mb-4" /></div>
        ) : filtered.map(cert => (
          <div key={cert._id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-slate-800">{cert.id}</h3>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${getStatusColor(cert.status)}`}>{cert.status}</span>
                </div>
                <p className="text-sm text-slate-600">👤 {cert.studentName}</p>
                <p className="text-xs text-slate-500">📚 {cert.courseName} • Batch: {cert.batchNumber}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Issued: {new Date(cert.issueDate).toLocaleDateString()} 
                  {cert.verificationUrl && <> • <a href={cert.verificationUrl} target="_blank" className="text-[#41bfb8] hover:underline">Verify Link</a></>}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {cert.status === 'pending' && (
                  <button onClick={() => handleActivate(cert.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold hover:bg-emerald-100">
                    <FiCheck size={14} /> Activate
                  </button>
                )}
                {cert.status === 'active' && (
                  <button onClick={() => handleRevoke(cert.id)}
                    className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg"><FiShield size={16} /></button>
                )}
                <button onClick={() => handleDelete(cert.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><FiTrash2 size={16} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-bold text-slate-800">Issue Certificate</h2>
              <button onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Student Name*</label>
                  <input value={form.studentName} onChange={e => setForm({...form, studentName: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Student ID*</label>
                  <input value={form.studentId} onChange={e => setForm({...form, studentId: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              </div>
              <div><label className="block text-xs font-bold text-slate-600 mb-1">Course Name*</label>
                <input value={form.courseName} onChange={e => setForm({...form, courseName: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Batch ID*</label>
                  <input value={form.batchId} onChange={e => setForm({...form, batchId: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Batch Number*</label>
                  <input value={form.batchNumber} onChange={e => setForm({...form, batchNumber: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Start Date*</label>
                  <input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">End Date*</label>
                  <input type="date" value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 border rounded-xl text-sm font-bold text-slate-600">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#41bfb8] text-white rounded-xl text-sm font-bold">Issue</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
