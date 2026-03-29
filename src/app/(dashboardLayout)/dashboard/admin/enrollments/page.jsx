'use client';

import React, { useState, useEffect } from 'react';
import {
  FiUsers, FiLoader, FiCheckCircle, FiXCircle, FiClock,
  FiSearch, FiFilter, FiDollarSign, FiEye, FiDownload,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';

export default function AdminEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [enrollRes, statsRes] = await Promise.all([
          fetch(`${API}/enrollments/all`, {
            headers: { Authorization: `Bearer ${getToken()}` },
          }),
          fetch(`${API}/enrollments/stats`, {
            headers: { Authorization: `Bearer ${getToken()}` },
          }),
        ]);
        const enrollData = await enrollRes.json();
        const statsData = await statsRes.json();

        setEnrollments(enrollData.success ? enrollData.data || [] : []);
        setStats(statsData.success ? statsData.data : null);
      } catch (e) {
        console.error('Error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handleVerifyPayment = async (enrollmentId, transactionId) => {
    if (!confirm('Verify this payment and activate course access?')) return;
    try {
      const res = await fetch(`${API}/enrollments/verify-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ transactionId, status: 'paid' }),
      });
      const data = await res.json();
      if (data.success) {
        setEnrollments(prev =>
          prev.map(e => e._id === enrollmentId ? { ...e, payment: { ...e.payment, status: 'paid' }, status: 'active' } : e)
        );
        alert('Payment verified! Student now has access.');
      } else {
        alert(data.message || 'Verification failed');
      }
    } catch {
      alert('Network error');
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this enrollment?')) return;
    try {
      await fetch(`${API}/enrollments/cancel/${id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      setEnrollments(prev =>
        prev.map(e => e._id === id ? { ...e, status: 'cancelled' } : e)
      );
    } catch {
      alert('Failed to cancel');
    }
  };

  const handleDownloadInvoice = async (enrollmentId) => {
    try {
      const res = await fetch(`${API}/invoice/download/${enrollmentId}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `invoice-${enrollmentId}.pdf`;
        a.click();
      }
    } catch {
      alert('Invoice download failed');
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      'active': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'pending': 'bg-amber-50 text-amber-700 border-amber-200',
      'cancelled': 'bg-red-50 text-red-600 border-red-200',
      'completed': 'bg-blue-50 text-blue-700 border-blue-200',
    };
    return map[status] || 'bg-slate-100 text-slate-500 border-slate-200';
  };

  const getPaymentBadge = (status) => {
    const map = {
      'paid': 'bg-emerald-50 text-emerald-700',
      'pending': 'bg-amber-50 text-amber-700',
      'failed': 'bg-red-50 text-red-600',
    };
    return map[status] || 'bg-slate-50 text-slate-500';
  };

  const filtered = enrollments
    .filter(e => {
      if (filter === 'all') return true;
      if (filter === 'pending-payment') return e.payment?.status === 'pending';
      if (filter === 'active') return e.status === 'active';
      if (filter === 'manual') return e.payment?.method === 'manual';
      return true;
    })
    .filter(e => {
      if (!search) return true;
      const student = e.studentId || {};
      const course = e.courseId || {};
      return (
        student.firstName?.toLowerCase().includes(search.toLowerCase()) ||
        student.email?.toLowerCase().includes(search.toLowerCase()) ||
        course.title?.toLowerCase().includes(search.toLowerCase())
      );
    });

  if (loading) {
    return (
      <div className="p-6 min-h-screen bg-slate-50 flex items-center justify-center">
        <FiLoader className="animate-spin text-[#41bfb8]" size={30} />
        <p className="ml-3 text-slate-500">Loading enrollments...</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 outfit">Enrollment Management</h1>
        <p className="text-slate-500 mt-1">Manage student enrollments and verify payments</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-teal-50 flex items-center justify-center">
                <FiUsers className="text-[#41bfb8]" size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Total</p>
                <p className="text-xl font-bold text-slate-900">{stats.total || enrollments.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center">
                <FiCheckCircle className="text-emerald-600" size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Active</p>
                <p className="text-xl font-bold text-slate-900">{stats.active || 0}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center">
                <FiClock className="text-amber-600" size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Pending Payment</p>
                <p className="text-xl font-bold text-slate-900">{stats.pendingPayment || 0}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
                <FiDollarSign className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Revenue</p>
                <p className="text-xl font-bold text-slate-900">৳{(stats.totalRevenue || 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 mb-6 shadow-sm">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-2.5 text-slate-400" />
          <input
            placeholder="Search by student or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#41bfb8]/20 focus:border-[#41bfb8] outline-none text-sm"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending-payment', label: '⏳ Pending' },
            { id: 'active', label: '✓ Active' },
            { id: 'manual', label: '🏦 Manual' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${filter === tab.id ? 'bg-white shadow-sm text-[#41bfb8]' : 'text-slate-500'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="text-left px-5 py-3 text-[10px] font-black text-slate-400 uppercase">Student</th>
                <th className="text-left px-5 py-3 text-[10px] font-black text-slate-400 uppercase">Course</th>
                <th className="text-left px-5 py-3 text-[10px] font-black text-slate-400 uppercase">Amount</th>
                <th className="text-left px-5 py-3 text-[10px] font-black text-slate-400 uppercase">Method</th>
                <th className="text-left px-5 py-3 text-[10px] font-black text-slate-400 uppercase">Payment</th>
                <th className="text-left px-5 py-3 text-[10px] font-black text-slate-400 uppercase">Status</th>
                <th className="text-left px-5 py-3 text-[10px] font-black text-slate-400 uppercase">Date</th>
                <th className="text-right px-5 py-3 text-[10px] font-black text-slate-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-slate-400">
                    <FiUsers className="mx-auto mb-3" size={30} />
                    <p>No enrollments found</p>
                  </td>
                </tr>
              ) : filtered.map((e) => {
                const student = e.studentId || {};
                const course = e.courseId || {};
                const payment = e.payment || {};

                return (
                  <tr key={e._id} className="hover:bg-slate-50/50 transition">
                    <td className="px-5 py-3">
                      <p className="text-sm font-bold text-slate-800">{`${student.firstName || ''} ${student.lastName || ''}`.trim() || 'Student'}</p>
                      <p className="text-[11px] text-slate-400">{student.email}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-sm font-medium text-slate-700 max-w-[200px] truncate">{course.title || 'Course'}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm font-bold text-slate-800">৳{(payment.amount || 0).toLocaleString()}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs font-medium text-slate-600">{payment.method || '-'}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${getPaymentBadge(payment.status)}`}>
                        {payment.status || '-'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-1 text-[10px] font-bold rounded-full border ${getStatusBadge(e.status)}`}>
                        {e.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs text-slate-500">
                        {new Date(e.enrolledAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center gap-1 justify-end">
                        {payment.status === 'pending' && (
                          <button
                            onClick={() => handleVerifyPayment(e._id, payment.transactionId)}
                            className="px-3 py-1.5 bg-emerald-500 text-white text-[10px] font-bold rounded-lg hover:bg-emerald-600 transition"
                          >
                            ✓ Verify
                          </button>
                        )}
                        {payment.status === 'paid' && (
                          <button
                            onClick={() => handleDownloadInvoice(e._id)}
                            className="p-1.5 text-slate-400 hover:text-[#41bfb8] transition"
                            title="Download Invoice"
                          >
                            <FiDownload size={14} />
                          </button>
                        )}
                        {e.status === 'active' && (
                          <button
                            onClick={() => handleCancel(e._id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 transition"
                            title="Cancel Enrollment"
                          >
                            <FiXCircle size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
