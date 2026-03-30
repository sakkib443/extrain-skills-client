'use client';

import React, { useState, useEffect } from 'react';
import {
  FiCalendar, FiUsers, FiClock, FiBook, FiLoader,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function MyBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [batchRes, enrollRes] = await Promise.all([
        fetch(`${API}/batches/my-batches`, { headers }).then(r => r.json()),
        fetch(`${API}/enrollments/all`, { headers }).then(r => r.json()),
      ]);
      setBatches(batchRes.data || []);
      setEnrollments(enrollRes.data || []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStudentCount = (batchId) => {
    return enrollments.filter(e => {
      const eBatch = typeof e.batchId === 'object' ? e.batchId?._id : e.batchId;
      return eBatch === batchId;
    }).length;
  };

  const filtered = batches.filter(b => filter === 'all' || b.status === filter);
  const statusCounts = {
    all: batches.length,
    active: batches.filter(b => b.status === 'active').length,
    upcoming: batches.filter(b => b.status === 'upcoming').length,
    completed: batches.filter(b => b.status === 'completed').length,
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
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 outfit">My Batches</h1>
        <p className="text-sm text-slate-500 mt-0.5">Your assigned batches and class schedules</p>
      </div>

      {/* Filter */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {Object.entries(statusCounts).map(([key, count]) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize transition ${filter === key ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            {key} ({count})
          </button>
        ))}
      </div>

      {/* Batches */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center">
          <FiBook className="mx-auto text-slate-300 mb-4" size={40} />
          <h3 className="text-lg font-bold text-slate-700 mb-1">No Batches Found</h3>
          <p className="text-sm text-slate-500">You haven't been assigned to any batches yet.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(batch => {
            const studentCount = getStudentCount(batch._id);
            return (
              <div key={batch._id} className="bg-white rounded-xl border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden group">
                {/* Card Header */}
                <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${statusDot[batch.status] || 'bg-slate-400'}`} />
                    <span className={`text-[10px] font-bold uppercase ${
                      batch.status === 'active' ? 'text-emerald-700' :
                      batch.status === 'upcoming' ? 'text-blue-700' : 'text-slate-500'
                    }`}>{batch.status}</span>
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

                  {/* Schedule */}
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

                  {/* Real Student Count */}
                  <div className="flex items-center gap-4 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <FiUsers size={12} className="text-teal-500" />
                      <span className="font-bold text-teal-700">{studentCount}</span>
                      <span className="text-slate-400">/ {batch.maxStudents || 50} students</span>
                    </div>
                    {/* Progress bar */}
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-teal-500 rounded-full transition-all" style={{ width: `${Math.min(100, (studentCount / (batch.maxStudents || 50)) * 100)}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
