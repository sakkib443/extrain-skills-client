'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FiLoader, FiShoppingCart, FiCheck, FiX, FiSearch,
  FiDollarSign, FiClock, FiAlertCircle,
  FiChevronDown, FiCalendar, FiFilter, FiGlobe, FiBookOpen, FiTrash2,
} from 'react-icons/fi';
import { SkeletonCard, SkeletonRow } from '@/components/Shared/Skeleton';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [installments, setInstallments] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterCourse, setFilterCourse] = useState('all');
  const [processing, setProcessing] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => { loadOrders(); }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/enrollments/all?includeDeleted=true`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      const allOrders = data.data || [];
      setOrders(allOrders);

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
          } catch (e) { }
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
        alert('✅ Order approved!');
      } else {
        alert(data.message || 'Error');
      }
    } catch (err) {
      alert('Error approving');
    } finally {
      setProcessing(null);
    }
  };

  const handleStatusChange = async (enrollmentId, newStatus) => {
    setProcessing(enrollmentId);
    try {
      const endpoint = newStatus === 'active'
        ? `${API}/enrollments/approve/${enrollmentId}`
        : `${API}/enrollments/cancel/${enrollmentId}`;
      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      if (data.success) loadOrders();
      else alert(data.message || 'Error');
    } catch (err) {
      alert('Error updating status');
    } finally {
      setProcessing(null);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!confirm('⚠️ এই অর্ডারটি permanently ডিলিট হবে। আপনি কি নিশ্চিত?')) return;
    setProcessing(orderId);
    try {
      const res = await fetch(`${API}/enrollments/order/${orderId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      if (data.success) {
        loadOrders();
        alert('✅ অর্ডার সফলভাবে ডিলিট হয়েছে!');
      } else {
        alert(data.message || 'Error');
      }
    } catch (err) {
      alert('Error deleting order');
    } finally {
      setProcessing(null);
    }
  };

  const getStatusColor = (s) => ({
    active: 'bg-emerald-50 text-emerald-600 border-emerald-300',
    pending: 'bg-amber-50 text-amber-600 border-amber-300',
    cancelled: 'bg-red-50 text-red-500 border-red-300',
    completed: 'bg-blue-50 text-blue-600 border-blue-300',
    deleted: 'bg-rose-100 text-rose-600 border-rose-400',
  }[s] || 'bg-slate-100 text-slate-500 border-slate-300');

  const getPaymentColor = (s) => ({
    paid: 'bg-emerald-50 text-emerald-600 border-emerald-300',
    pending: 'bg-amber-50 text-amber-600 border-amber-300',
    failed: 'bg-red-50 text-red-500 border-red-300',
  }[s] || 'bg-slate-100 text-slate-500 border-slate-300');

  const getInstColor = (s) => ({
    paid: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    due: 'bg-amber-50 text-amber-600 border-amber-200',
    overdue: 'bg-red-50 text-red-500 border-red-200',
    upcoming: 'bg-blue-50 text-blue-500 border-blue-200',
  }[s] || 'bg-slate-50 text-slate-500 border-slate-200');

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const totalRevenue = orders.filter(o => o.payment?.status === 'paid').reduce((s, o) => s + (o.payment?.amount || 0), 0);
  const pendingAmount = orders.filter(o => o.payment?.status === 'pending').reduce((s, o) => s + (o.payment?.amount || 0), 0);

  // Build unique course list for filter
  const courseMap = new Map();
  orders.forEach(o => { if (o.courseId?._id) courseMap.set(o.courseId._id, o.courseId.title); });
  const courseList = Array.from(courseMap, ([id, title]) => ({ id, title }));

  const filtered = orders.filter(o => {
    const matchStatus = filterStatus === 'all' ||
      (filterStatus === 'pending' && o.status === 'pending') ||
      (filterStatus === 'active' && o.status === 'active') ||
      (filterStatus === 'cancelled' && o.status === 'cancelled') ||
      (filterStatus === 'deleted' && o.status === 'deleted') ||
      (filterStatus === 'installment' && installments[o._id]);
    const matchType = filterType === 'all' || (o.courseId?.type || '').toLowerCase() === filterType;
    const matchCourse = filterCourse === 'all' || o.courseId?._id === filterCourse;
    const term = searchTerm.toLowerCase();
    const name = `${o.studentId?.firstName || ''} ${o.studentId?.lastName || ''} ${o.studentId?.name || ''}`.toLowerCase();
    const course = (o.courseId?.title || '').toLowerCase();
    const txn = (o.payment?.transactionId || '').toLowerCase();
    return matchStatus && matchType && matchCourse && (name.includes(term) || course.includes(term) || txn.includes(term));
  });

  return (
    <div className="poppins space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 outfit">Orders</h1>
        <p className="text-sm text-slate-500 mt-1">All course purchase orders & payment tracking</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          <>{[1,2,3,4].map(i => <SkeletonCard key={i} />)}</>
        ) : [
          { label: 'Total Orders', value: orders.length, icon: FiShoppingCart, color: 'text-slate-700', bg: 'bg-slate-100' },
          { label: 'Pending', value: pendingOrders.length, icon: FiClock, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Collected', value: `৳${totalRevenue.toLocaleString()}`, icon: FiDollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Due Amount', value: `৳${pendingAmount.toLocaleString()}`, icon: FiAlertCircle, color: 'text-red-500', bg: 'bg-red-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                <s.icon size={18} className={s.color} />
              </div>
              <div>
                <p className={`text-xl font-semibold ${s.color}`}>{s.value}</p>
                <p className="text-sm text-slate-400">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-3 text-slate-400" size={16} />
            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, course, or transaction ID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200/60 text-sm focus:border-teal-400 outline-none bg-white shadow-sm" />
          </div>
          <div className="flex gap-1 bg-slate-100 rounded-xl p-1 flex-wrap">
            {['all', 'pending', 'active', 'installment', 'cancelled', 'deleted'].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`px-3 py-2 rounded-lg text-sm capitalize transition ${filterStatus === s ? 'bg-white text-teal-600 shadow-sm font-medium' : 'text-slate-500'}`}>
                {s === 'installment' ? '📋 Installment' : s === 'deleted' ? '🗑️ Deleted' : s}
              </button>
            ))}
          </div>
        </div>

        {/* Advanced Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-slate-400 flex items-center gap-1"><FiFilter size={13} /> Filters:</span>

          {/* Course Type */}
          <div className="relative">
            <FiGlobe size={13} className="absolute left-2.5 top-[8px] pointer-events-none text-slate-400" />
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
              className={`appearance-none pl-8 pr-7 py-1.5 rounded-lg border text-sm cursor-pointer outline-none transition ${
                filterType !== 'all' ? 'bg-teal-50 text-teal-600 border-teal-200' : 'bg-white text-slate-600 border-slate-200'
              }`}>
              <option value="all">All Types</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="recorded">Recorded</option>
            </select>
            <FiChevronDown size={12} className="absolute right-2 top-[9px] pointer-events-none text-slate-300" />
          </div>

          {/* Course */}
          <div className="relative">
            <FiBookOpen size={13} className="absolute left-2.5 top-[8px] pointer-events-none text-slate-400" />
            <select value={filterCourse} onChange={(e) => setFilterCourse(e.target.value)}
              className={`appearance-none pl-8 pr-7 py-1.5 rounded-lg border text-sm cursor-pointer outline-none transition max-w-[220px] truncate ${
                filterCourse !== 'all' ? 'bg-teal-50 text-teal-600 border-teal-200' : 'bg-white text-slate-600 border-slate-200'
              }`}>
              <option value="all">All Courses</option>
              {courseList.map(c => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
            <FiChevronDown size={12} className="absolute right-2 top-[9px] pointer-events-none text-slate-300" />
          </div>

          {/* Clear all filters */}
          {(filterStatus !== 'all' || filterType !== 'all' || filterCourse !== 'all' || searchTerm) && (
            <button onClick={() => { setFilterStatus('all'); setFilterType('all'); setFilterCourse('all'); setSearchTerm(''); }}
              className="px-3 py-1.5 rounded-lg text-sm text-rose-500 hover:bg-rose-50 transition border border-rose-200">
              ✕ Clear
            </button>
          )}

          <span className="ml-auto text-sm text-slate-400">{filtered.length} of {orders.length} orders</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
        {loading ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100">
                  {['Student','Course','Amount','TXN ID','Payment','Status','Installment','Date','Actions'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-sm font-medium text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>{[1,2,3,4,5].map(i => <SkeletonRow key={i} />)}</tbody>
            </table>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center">
            <FiShoppingCart className="mx-auto text-slate-300 mb-3" size={36} />
            <h3 className="font-medium text-slate-600 text-base">No Orders Found</h3>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-sm font-medium text-slate-500">Student</th>
                  <th className="text-left px-5 py-3 text-sm font-medium text-slate-500">Course</th>
                  <th className="text-left px-5 py-3 text-sm font-medium text-slate-500">Amount</th>
                  <th className="text-left px-5 py-3 text-sm font-medium text-slate-500">TXN ID / Method</th>
                  <th className="text-center px-5 py-3 text-sm font-medium text-slate-500">Payment</th>
                  <th className="text-center px-5 py-3 text-sm font-medium text-slate-500">Status</th>
                  <th className="text-center px-5 py-3 text-sm font-medium text-slate-500">Installment</th>
                  <th className="text-left px-5 py-3 text-sm font-medium text-slate-500">Date & Time</th>
                  <th className="text-right px-5 py-3 text-sm font-medium text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => {
                  const student = order.studentId || {};
                  const course = order.courseId || {};
                  const payment = order.payment || {};
                  const inst = installments[order._id] || [];
                  const paidInst = inst.filter(i => i.status === 'paid').length;
                  const totalInst = inst.length;
                  const overdue = inst.filter(i => i.status === 'overdue').length;
                  const nextDue = inst.find(i => i.status === 'due' || i.status === 'upcoming');
                  const isExpanded = expandedOrder === order._id;
                  const orderDate = new Date(order.createdAt || order.enrolledAt);
                  const studentName = `${student.firstName || student.name || 'Student'} ${student.lastName || ''}`.trim();

                  return (
                    <React.Fragment key={order._id}>
                      <tr className="border-b border-slate-100 hover:bg-slate-50/50 transition">
                        {/* Student */}
                        <td className="px-5 py-3.5">
                          <Link href={`/dashboard/admin/user/${student._id || ''}`} className="flex items-center gap-2.5 group">
                            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                              {studentName.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm text-slate-700 group-hover:text-teal-600 transition truncate max-w-[140px]">
                                {studentName}
                              </p>
                              <p className="text-xs text-slate-400 truncate max-w-[140px]">{student.email}</p>
                            </div>
                          </Link>
                        </td>

                        {/* Course */}
                        <td className="px-5 py-3.5">
                          <p className="text-sm text-slate-700 truncate max-w-[160px]">{course.title || 'Course'}</p>
                        </td>

                        {/* Amount */}
                        <td className="px-5 py-3.5">
                          <span className="text-sm font-medium text-slate-700">৳{(payment.amount || 0).toLocaleString()}</span>
                        </td>

                        {/* TXN */}
                        <td className="px-5 py-3.5">
                          {payment.transactionId ? (
                            <div>
                              <p className="font-mono text-sm text-slate-600">{payment.transactionId}</p>
                              <p className="text-xs text-slate-400 capitalize">{payment.method}</p>
                            </div>
                          ) : (
                            <span className="text-sm text-slate-400 capitalize">{payment.method || '—'}</span>
                          )}
                        </td>

                        {/* Payment Status */}
                        <td className="px-5 py-3.5 text-center">
                          <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-medium border ${getPaymentColor(payment.status)}`}>
                            {payment.status || '—'}
                          </span>
                        </td>

                        {/* Order Status — Editable */}
                        <td className="px-5 py-3.5 text-center">
                          <div className="relative inline-block">
                            <select
                              value={order.status}
                              onChange={(e) => handleStatusChange(order._id, e.target.value)}
                              disabled={processing === order._id || order.status === 'deleted'}
                              className={`appearance-none px-3 py-1.5 pr-7 rounded-md text-xs font-medium border cursor-pointer outline-none disabled:opacity-50 ${getStatusColor(order.status)}`}
                            >
                              <option value="pending">Pending</option>
                              <option value="active">Approved</option>
                              <option value="cancelled">Cancelled</option>
                              <option value="completed">Completed</option>
                              {order.status === 'deleted' && <option value="deleted">🗑️ Deleted</option>}
                            </select>
                            <FiChevronDown size={10} className="absolute right-2 top-2.5 pointer-events-none opacity-40" />
                          </div>
                        </td>

                        {/* Installment */}
                        <td className="px-5 py-3.5 text-center">
                          {totalInst > 0 ? (
                            <button onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-blue-50 text-blue-600 text-xs font-medium hover:bg-blue-100 transition border border-blue-200">
                              {paidInst}/{totalInst} paid
                              {overdue > 0 && <span className="text-red-500 ml-1">({overdue} overdue)</span>}
                              <FiChevronDown size={11} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            </button>
                          ) : (
                            <span className="text-sm text-slate-300">—</span>
                          )}
                        </td>

                        {/* Date + Time */}
                        <td className="px-5 py-3.5">
                          <p className="text-sm text-slate-600">{orderDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                          <p className="text-xs text-slate-400">{orderDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center gap-1.5 justify-end">
                            {order.status === 'pending' && (
                              <>
                                <button onClick={() => handleApprove(order._id)} disabled={processing === order._id}
                                  className="px-4 py-2 bg-emerald-500 text-white text-sm rounded-lg hover:bg-emerald-600 disabled:opacity-50 transition">
                                  ✓ Approve
                                </button>
                                <button onClick={() => handleStatusChange(order._id, 'cancelled')} disabled={processing === order._id}
                                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition">
                                  <FiX size={16} />
                                </button>
                              </>
                            )}
                            {order.status === 'active' && <span className="text-sm text-emerald-500">✓ Approved</span>}
                            {order.status === 'cancelled' && <span className="text-sm text-red-400">Cancelled</span>}
                            {order.status === 'deleted' && <span className="text-sm text-rose-500 font-medium">🗑️ Enrollment Deleted</span>}
                            {/* Delete button - always visible for admin */}
                            <button
                              onClick={() => handleDeleteOrder(order._id)}
                              disabled={processing === order._id}
                              title="Permanently delete this order"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition border border-transparent hover:border-red-200 disabled:opacity-50"
                            >
                              <FiTrash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Installment Detail */}
                      {isExpanded && totalInst > 0 && (
                        <tr>
                          <td colSpan={9} className="bg-slate-50/70 px-5 py-4 border-b border-slate-100">
                            <div className="ml-12">
                              <p className="text-sm font-medium text-slate-500 mb-3">Installment Plan</p>
                              <div className="space-y-2">
                                {inst.map((item, idx) => (
                                  <div key={item._id} className={`flex items-center gap-4 p-3 rounded-xl border ${getInstColor(item.status)}`}>
                                    <span className="text-sm font-medium w-6 text-center">#{item.installmentNumber || idx + 1}</span>
                                    <span className="text-sm font-medium flex-1">৳{item.amount?.toLocaleString()}</span>
                                    <span className="text-sm flex items-center gap-1">
                                      <FiCalendar size={13} />
                                      Due: {new Date(item.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </span>
                                    {item.paidDate && (
                                      <span className="text-sm flex items-center gap-1">
                                        <FiCheck size={13} />
                                        Paid: {new Date(item.paidDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} {new Date(item.paidDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                                      </span>
                                    )}
                                    {item.transactionId && <span className="font-mono text-xs text-slate-500">TXN: {item.transactionId}</span>}
                                    <span className={`px-2 py-0.5 rounded text-xs font-medium uppercase border ${getInstColor(item.status)}`}>
                                      {item.status}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              {nextDue && (
                                <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-200 text-sm text-amber-700">
                                  <FiAlertCircle className="inline mr-1" size={14} />
                                  Next payment: <strong>৳{nextDue.amount?.toLocaleString()}</strong> due on{' '}
                                  <strong>{new Date(nextDue.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</strong>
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
