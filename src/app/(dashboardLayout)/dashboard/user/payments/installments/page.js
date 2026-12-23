'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FiLoader, FiCheckCircle, FiClock, FiAlertTriangle,
  FiDollarSign, FiCalendar, FiArrowLeft, FiCreditCard,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function InstallmentsPage() {
  const [installments, setInstallments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);

  useEffect(() => {
    const fetchInstallments = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token') || '';
        const res = await fetch(`${API}/installments/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) setInstallments(data.data || []);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchInstallments();
  }, []);

  const handlePayInstallment = async (id) => {
    setPayingId(id);
    try {
      const token = localStorage.getItem('token') || '';
      // Demo mode: auto-pay
      const res = await fetch(`${API}/installments/${id}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          transactionId: `DEMO_INST_${Date.now()}`,
          method: 'demo',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setInstallments(prev =>
          prev.map(inst => inst._id === id ? { ...inst, status: 'paid', paidDate: new Date() } : inst)
        );
        alert('✅ Installment paid successfully!');
      } else {
        alert(data.message || 'Payment failed');
      }
    } catch {
      alert('Network error');
    } finally {
      setPayingId(null);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'paid': return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: FiCheckCircle };
      case 'due': return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', icon: FiClock };
      case 'overdue': return { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200', icon: FiAlertTriangle };
      default: return { bg: 'bg-slate-50', text: 'text-slate-500', border: 'border-slate-200', icon: FiClock };
    }
  };

  // Group by course
  const grouped = installments.reduce((acc, inst) => {
    const courseId = inst.courseId?._id || 'unknown';
    if (!acc[courseId]) acc[courseId] = { course: inst.courseId, items: [] };
    acc[courseId].items.push(inst);
    return acc;
  }, {});

  // Stats
  const totalDue = installments.filter(i => i.status === 'due' || i.status === 'overdue').reduce((a, i) => a + i.amount, 0);
  const totalPaid = installments.filter(i => i.status === 'paid').reduce((a, i) => a + i.amount, 0);
  const overdueCount = installments.filter(i => i.status === 'overdue').length;

  if (loading) {
    return (
      <div className="p-6 min-h-screen bg-slate-50 flex items-center justify-center">
        <FiLoader className="animate-spin text-[#41bfb8]" size={30} />
        <p className="ml-3 text-slate-500">Loading installments...</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 outfit">Installment Tracker</h1>
        <p className="text-slate-500 mt-1">Track your installment payments</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center">
              <FiCheckCircle className="text-emerald-600" size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Total Paid</p>
              <p className="text-xl font-bold text-slate-900 outfit">৳{totalPaid.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
              <FiDollarSign className="text-blue-600" size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Due Amount</p>
              <p className="text-xl font-bold text-slate-900 outfit">৳{totalDue.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${overdueCount > 0 ? 'bg-red-50' : 'bg-slate-50'}`}>
              <FiAlertTriangle className={overdueCount > 0 ? 'text-red-600' : 'text-slate-400'} size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Overdue</p>
              <p className={`text-xl font-bold outfit ${overdueCount > 0 ? 'text-red-600' : 'text-slate-900'}`}>{overdueCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Installment Groups */}
      {Object.keys(grouped).length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
          <FiCreditCard className="mx-auto text-4xl text-slate-300 mb-4" />
          <h3 className="text-lg font-bold text-slate-700 mb-2">No Installments</h3>
          <p className="text-slate-500 text-sm">You don&apos;t have any installment plans.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.values(grouped).map(({ course, items }) => (
            <div key={course?._id || 'unknown'} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Course Header */}
              <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
                <div className="flex items-center gap-3">
                  {course?.image && (
                    <img src={course.image} alt="" className="w-12 h-12 rounded-xl object-cover" />
                  )}
                  <div>
                    <h3 className="font-bold text-slate-800">{course?.title || 'Course'}</h3>
                    <p className="text-xs text-slate-500">{items.length} installments • Total: ৳{items.reduce((a, i) => a + i.amount, 0).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="p-6">
                <div className="space-y-4">
                  {items.sort((a, b) => a.installmentNumber - b.installmentNumber).map((inst, idx) => {
                    const style = getStatusStyle(inst.status);
                    const StatusIcon = style.icon;
                    const isLast = idx === items.length - 1;

                    return (
                      <div key={inst._id} className="flex gap-4">
                        {/* Timeline Line */}
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${style.bg} border ${style.border}`}>
                            <StatusIcon className={style.text} size={14} />
                          </div>
                          {!isLast && <div className="w-0.5 flex-1 bg-slate-100 mt-1" />}
                        </div>

                        {/* Content */}
                        <div className={`flex-1 flex items-center justify-between p-4 rounded-xl border ${style.border} ${style.bg} mb-1`}>
                          <div>
                            <p className="text-sm font-bold text-slate-800">
                              Installment #{inst.installmentNumber}
                            </p>
                            <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <FiCalendar size={12} />
                                Due: {new Date(inst.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </span>
                              {inst.paidDate && (
                                <span className="text-emerald-600">
                                  Paid: {new Date(inst.paidDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-lg font-bold text-slate-800">৳{inst.amount.toLocaleString()}</span>
                            {(inst.status === 'due' || inst.status === 'overdue') && (
                              // The office takes the payment and marks it paid
                              <a
                                href={`https://wa.me/8801711946614?text=${encodeURIComponent(`Installment ${inst.installmentNumber || ''} payment: ৳${inst.amount}`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-4 py-2 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white text-xs font-bold rounded-lg hover:shadow-lg transition-all"
                              >
                                Pay via office
                              </a>
                            )}
                            {inst.status === 'paid' && (
                              <span className="px-3 py-1.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">✓ PAID</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
