'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FiCalendar, FiUsers, FiClock, FiBook, FiLoader, FiArrowRight, FiCheck,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function MyBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/batches/my-batches`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setBatches(data.data || []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = batches.filter(b => filter === 'all' || b.status === filter);
  const statusCounts = {
    all: batches.length,
    active: batches.filter(b => b.status === 'active').length,
    upcoming: batches.filter(b => b.status === 'upcoming').length,
    completed: batches.filter(b => b.status === 'completed').length,
  };

  const statusStyles = {
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    upcoming: 'bg-blue-50 text-blue-700 border-blue-200',
    completed: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const statusDot = {
    active: 'bg-emerald-500',
    upcoming: 'bg-blue-500',
    completed: 'bg-slate-400',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <FiLoader className="animate-spin text-teal-500" size={28} />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 outfit">My Batches</h1>
        <p className="text-sm text-slate-500 mt-0.5">Your assigned batches and class schedules</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {Object.entries(statusCounts).map(([key, count]) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize transition ${filter === key ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            {key} ({count})
          </button>
        ))}
      </div>

      {/* Batches Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center">
          <FiBook className="mx-auto text-slate-300 mb-4" size={40} />
          <h3 className="text-lg font-bold text-slate-700 mb-1">No Batches Found</h3>
          <p className="text-sm text-slate-500">You haven't been assigned to any batches yet.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(batch => (
            <div key={batch._id} className="bg-white rounded-xl border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden group">
              {/* Card Header with status color */}
              <div className={`px-5 py-3 border-b border-slate-100 flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${statusDot[batch.status] || 'bg-slate-400'}`} />
                  <span className={`text-[10px] font-bold uppercase ${statusStyles[batch.status]?.split(' ')[1] || 'text-slate-500'}`}>
                    {batch.status}
                  </span>
                </div>
                <code className="text-[10px] text-slate-400 font-mono">{batch.id}</code>
              </div>

              {/* Card Body */}
              <div className="p-5 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 group-hover:text-teal-600 transition">
                    {batch.name || batch.courseName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{batch.courseId?.title || batch.courseName}</p>
                </div>

                {/* Schedule Info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <FiCalendar size={12} className="text-blue-500" />
                    <span>
                      {batch.startDate ? new Date(batch.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                      {' → '}
                      {batch.endDate ? new Date(batch.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                    </span>
                  </div>

                  {batch.classTime && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <FiClock size={12} className="text-amber-500" />
                      <span className="font-medium text-amber-700">{batch.classTime}</span>
                    </div>
                  )}

                  {batch.classDays?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {batch.classDays.map(day => (
                        <span key={day} className="text-[9px] font-bold bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded border border-amber-100">
                          {day.slice(0, 3)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <FiUsers size={12} className="text-teal-500" />
                    <span className="font-semibold">{batch.maxStudents || 50}</span>
                    <span className="text-slate-400">seats</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
