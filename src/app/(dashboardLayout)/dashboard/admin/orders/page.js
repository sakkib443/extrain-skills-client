'use client';

import React, { useState, useEffect } from 'react';
import {
  FiLoader, FiShoppingCart, FiCheck, FiX, FiSearch,
  FiDollarSign, FiClock, FiEye, FiAlertCircle,
  FiChevronDown, FiCalendar, FiCreditCard, FiHash,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [installments, setInstallments] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [processing, setProcessing] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => { loadOrders(); }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/enrollments/all`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      const allOrders = data.data || [];
      setOrders(allOrders);

      // Load installments for each enrollment
      const installmentMap = {};
      await Promise.all(
        allOrders.map(async (order) => {
          try {
            const iRes = await fetch(`${API}/installments/enrollment/${order._id}`, {
              headers: { Authorization: `Bearer ${getToken()}` },
            });
            const iData = await iRes.json();
            if (iData.success && iData.data?.length > 0) {
              installmentMap[order._id] = iData.data;
            }
          } catch (e) { /* no installments */ }
        })
      );
      setInstallments(installmentMap);
    } catch (err) {
      console.error('Error loading orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (enrollmentId) => {
    if (!confirm('Approve this order and activate enrollment?')) return;
    setProcessing(enrollmentId);
    try {
      const res = await fetch(`${API}/enrollments/approve/${enrollmentId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        loadOrders();
        alert('✅ Order approved! Student enrolled successfully.');
      } else {
        alert(data.message || 'Error approving');
      }
    } catch (err) {
      alert('Error approving order');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (enrollmentId) => {
    if (!confirm('Cancel this order?')) return;
    setProcessing(enrollmentId);
    try {
      await fetch(`${API}/enrollments/cancel/${enrollmentId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      loadOrders();
    } catch (err) {
      alert('Error cancelling');
    } finally {
      setProcessing(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'pending': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'cancelled': return 'bg-red-50 text-red-600 border-red-200';
      case 'completed': return 'bg-blue-50 text-blue-700 border-blue-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getPaymentColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-emerald-50 text-emerald-700';
      case 'pending': return 'bg-amber-50 text-amber-700';
      case 'failed': return 'bg-red-50 text-red-600';
      default: return 'bg-slate-50 text-slate-500';
    }
  };

  const getInstallmentStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'due': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'overdue': return 'bg-red-50 text-red-600 border-red-200';
      case 'upcoming': return 'bg-blue-50 text-blue-600 border-blue-200';
      default: return 'bg-slate-50 text-slate-500 border-slate-200';
    }
  };

  // Stats
  const pendingOrders = orders.filter(o => o.status === 'pending');
  const activeOrders = orders.filter(o => o.status === 'active');
  const totalRevenue = orders
    .filter(o => o.payment?.status === 'paid')
    .reduce((sum, o) => sum + (o.payment?.amount || 0), 0);
  const pendingAmount = orders
    .filter(o => o.payment?.status === 'pending')
    .reduce((sum, o) => sum + (o.payment?.amount || 0), 0);

  // Filter
  const filtered = orders.filter(o => {
    const matchStatus = filterStatus === 'all' ||
      (filterStatus === 'pending' && o.status === 'pending') ||
      (filterStatus === 'active' && o.status === 'active') ||
      (filterStatus === 'cancelled' && o.status === 'cancelled') ||
      (filterStatus === 'installment' && installments[o._id]);
    const term = searchTerm.toLowerCase();
    const studentName = `${o.studentId?.firstName || ''} ${o.studentId?.lastName || ''} ${o.studentId?.name || ''}`.toLowerCase();
    const course = (o.courseId?.title || '').toLowerCase();
    const txn = (o.payment?.transactionId || '').toLowerCase();
    return matchStatus && (studentName.includes(term) || course.includes(term) || txn.includes(term));
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <FiLoader className="animate-spin text-teal-500" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
          <p className="text-sm text-slate-500 mt-0.5">All course purchase orders & payment tracking</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
              <FiShoppingCart size={18} className="text-slate-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">{orders.length}</p>
              <p className="text-[11px] text-slate-500">Total Orders</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <FiClock size={18} className="text-amber-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-amber-600">{pendingOrders.length}</p>
              <p className="text-[11px] text-slate-500">Pending</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <FiDollarSign size={18} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-emerald-600">৳{totalRevenue.toLocaleString()}</p>
              <p className="text-[11px] text-slate-500">Collected</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <FiAlertCircle size={18} className="text-red-500" />
            </div>
            <div>
              <p className="text-xl font-bold text-red-500">৳{pendingAmount.toLocaleString()}</p>
              <p className="text-[11px] text-slate-500">Due Amount</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, course, or transaction ID..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200/60 text-sm focus:border-teal-400 outline-none bg-white shadow-sm"
          />
        </div>
        <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
          {['all', 'pending', 'active', 'installment', 'cancelled'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${filterStatus === s ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              {s === 'installment' ? '📋 Installment' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-16 text-center">
            <FiShoppingCart className="mx-auto text-slate-300 mb-3" size={36} />
            <h3 className="font-bold text-slate-700">No Orders Found</h3>
            <p className="text-sm text-slate-400 mt-1">No orders match your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Student</th>
                  <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course</th>
                  <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Amount</th>
                  <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">TXN ID / Method</th>
                  <th className="text-center px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Payment</th>
                  <th className="text-center px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="text-center px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Installment</th>
                  <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date</th>
                  <th className="text-right px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => {
                  const student = order.studentId || {};
                  const course = order.courseId || {};
                  const payment = order.payment || {};
                  const inst = installments[order._id] || [];
                  const paid = inst.filter(i => i.status === 'paid').length;
                  const total = inst.length;
                  const nextDue = inst.find(i => i.status === 'due' || i.status === 'upcoming');
                  const overdue = inst.filter(i => i.status === 'overdue').length;
                  const isExpanded = expandedOrder === order._id;

                  return (
                    <React.Fragment key={order._id}>
                      <tr className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                        {/* Student */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                              {(student.firstName || student.name || 'S').charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-800 text-xs truncate max-w-[120px]">
                                {student.firstName || student.name || 'Student'} {student.lastName || ''}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{student.email}</p>
                            </div>
                          </div>
                        </td>

                        {/* Course */}
                        <td className="px-5 py-3.5">
                          <p className="text-xs font-medium text-slate-700 truncate max-w-[150px]">{course.title || 'Course'}</p>
                          {course.type && <span className="text-[9px] font-bold uppercase text-slate-400">{course.type}</span>}
                        </td>

                        {/* Amount */}
                        <td className="px-5 py-3.5">
                          <span className="text-sm font-bold text-slate-800">৳{(payment.amount || 0).toLocaleString()}</span>
                        </td>

                        {/* TXN ID / Method */}
                        <td className="px-5 py-3.5">
                          {payment.transactionId ? (
                            <div>
                              <p className="font-mono text-[11px] font-bold text-slate-700">{payment.transactionId}</p>
                              <p className="text-[10px] text-slate-400 capitalize">{payment.method}</p>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 capitalize">{payment.method || '—'}</span>
                          )}
                        </td>

                        {/* Payment Status */}
                        <td className="px-5 py-3.5 text-center">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${getPaymentColor(payment.status)}`}>
                            {payment.status || '—'}
                          </span>
                        </td>

                        {/* Order Status */}
                        <td className="px-5 py-3.5 text-center">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase border ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </td>

                        {/* Installment */}
                        <td className="px-5 py-3.5 text-center">
                          {total > 0 ? (
                            <button onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-50 text-blue-600 text-[10px] font-bold hover:bg-blue-100 transition">
                              {paid}/{total} paid
                              {overdue > 0 && <span className="text-red-500">({overdue} overdue)</span>}
                              <FiChevronDown size={10} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-300">—</span>
                          )}
                        </td>

                        {/* Date */}
                        <td className="px-5 py-3.5">
                          <span className="text-[11px] text-slate-500">
                            {new Date(order.createdAt || order.enrolledAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center gap-1 justify-end">
                            {order.status === 'pending' && (
                              <>
                                <button onClick={() => handleApprove(order._id)} disabled={processing === order._id}
                                  className="px-3 py-1.5 bg-emerald-50 text-emerald-600 border border-emerald-200/60 text-[10px] font-bold rounded-lg hover:bg-emerald-500 hover:text-white hover:border-emerald-500 disabled:opacity-50 transition-all">
                                  {processing === order._id ? '...' : '✓ Approve'}
                                </button>
                                <button onClick={() => handleReject(order._id)} disabled={processing === order._id}
                                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition">
                                  <FiX size={14} />
                                </button>
                              </>
                            )}
                            {order.status === 'active' && (
                              <span className="text-[10px] text-emerald-500 font-bold">✓ Approved</span>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Installment Details Row */}
                      {isExpanded && total > 0 && (
                        <tr>
                          <td colSpan={9} className="bg-slate-50/50 px-5 py-3 border-b border-slate-100">
                            <div className="ml-10">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Installment Plan</p>
                              <div className="grid gap-2">
                                {inst.map((item, idx) => (
                                  <div key={item._id} className={`flex items-center gap-3 p-2.5 rounded-lg border ${getInstallmentStatusColor(item.status)}`}>
                                    <span className="text-[10px] font-bold w-5 text-center">#{item.installmentNumber || idx + 1}</span>
                                    <span className="text-xs font-bold flex-1">৳{item.amount?.toLocaleString()}</span>
                                    <span className="text-[10px] flex items-center gap-1">
                                      <FiCalendar size={9} />
                                      Due: {new Date(item.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                    </span>
                                    {item.paidDate && (
                                      <span className="text-[10px] flex items-center gap-1">
                                        <FiCheck size={9} />
                                        Paid: {new Date(item.paidDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                      </span>
                                    )}
                                    {item.transactionId && (
                                      <span className="font-mono text-[9px]">TXN: {item.transactionId}</span>
                                    )}
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${getInstallmentStatusColor(item.status)}`}>
                                      {item.status}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              {nextDue && (
                                <div className="mt-2 p-2 bg-amber-50 rounded-lg border border-amber-200 text-[11px] text-amber-700">
                                  <FiAlertCircle className="inline mr-1" size={11} />
                                  Next payment: <strong>৳{nextDue.amount?.toLocaleString()}</strong> due on <strong>{new Date(nextDue.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</strong>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
