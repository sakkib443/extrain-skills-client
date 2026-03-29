'use client';

import React, { useState, useEffect } from 'react';
import {
  FiLoader, FiUsers, FiSearch, FiBook, FiFilter,
  FiChevronDown, FiCheck, FiCalendar, FiHash,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';

export default function EnrollmentsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBatch, setFilterBatch] = useState('all');
  const [assigning, setAssigning] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [enrollRes, batchRes] = await Promise.all([
        fetch(`${API}/enrollments/all?status=active`, { headers: { Authorization: `Bearer ${getToken()}` } }),
        fetch(`${API}/batches`),
      ]);
      const enrollData = await enrollRes.json();
      const batchData = await batchRes.json();

      setEnrollments(enrollData.data || []);
      setBatches(batchData.data || []);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBatchAssign = async (enrollmentId, batchId) => {
    setAssigning(enrollmentId);
    try {
      const res = await fetch(`${API}/enrollments/${enrollmentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ batchId }),
      });
      const data = await res.json();
      if (data.success) {
        setEnrollments(prev =>
          prev.map(e => e._id === enrollmentId ? { ...e, batchId: batches.find(b => b._id === batchId) || batchId } : e)
        );
      } else {
        alert(data.message || 'Error assigning batch');
      }
    } catch (err) {
      alert('Error assigning batch');
    } finally {
      setAssigning(null);
    }
  };

  // Get batches for a specific course
  const getBatchesForCourse = (courseId) => {
    return batches.filter(b => {
      const bCourseId = typeof b.courseId === 'object' ? b.courseId?._id : b.courseId;
      return bCourseId === courseId || b.courseName === courseId;
    });
  };

  // Stats
  const totalEnrolled = enrollments.length;
  const withBatch = enrollments.filter(e => e.batchId).length;
  const withoutBatch = totalEnrolled - withBatch;

  // Unique courses
  const courseSet = new Map();
  enrollments.forEach(e => {
    if (e.courseId?._id) courseSet.set(e.courseId._id, e.courseId.title);
  });

  // Filter
  const filtered = enrollments.filter(e => {
    const matchSearch = !searchTerm ||
      `${e.studentId?.firstName || ''} ${e.studentId?.lastName || ''} ${e.studentId?.name || ''}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.courseId?.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchBatch = filterBatch === 'all' ||
      (filterBatch === 'unassigned' && !e.batchId) ||
      (filterBatch === 'assigned' && e.batchId);
    return matchSearch && matchBatch;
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
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Enrollments</h1>
        <p className="text-sm text-slate-500 mt-0.5">Active students enrolled in courses — manage batch assignments</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center">
              <FiUsers size={18} className="text-teal-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">{totalEnrolled}</p>
              <p className="text-[11px] text-slate-500">Total Enrolled</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <FiCheck size={18} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-emerald-600">{withBatch}</p>
              <p className="text-[11px] text-slate-500">Batch Assigned</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <FiHash size={18} className="text-amber-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-amber-600">{withoutBatch}</p>
              <p className="text-[11px] text-slate-500">No Batch</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <FiBook size={18} className="text-blue-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-blue-600">{courseSet.size}</p>
              <p className="text-[11px] text-slate-500">Courses</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student or course..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200/60 text-sm focus:border-teal-400 outline-none bg-white shadow-sm"
          />
        </div>
        <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
          {['all', 'unassigned', 'assigned'].map(s => (
            <button key={s} onClick={() => setFilterBatch(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${filterBatch === s ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Enrollment Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/60 p-16 text-center shadow-sm">
          <FiUsers className="mx-auto text-slate-300 mb-3" size={36} />
          <h3 className="font-bold text-slate-700">No Enrollments Found</h3>
          <p className="text-sm text-slate-400 mt-1">Active enrollments will appear here after orders are approved.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Student</th>
                  <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course</th>
                  <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Enrolled On</th>
                  <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Progress</th>
                  <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider min-w-[200px]">Batch Assignment</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(enrollment => {
                  const student = enrollment.studentId || {};
                  const course = enrollment.courseId || {};
                  const batch = typeof enrollment.batchId === 'object' ? enrollment.batchId : null;
                  const currentBatchId = batch?._id || (typeof enrollment.batchId === 'string' ? enrollment.batchId : '');
                  const courseBatches = getBatchesForCourse(course._id);
                  // Also include all batches if course-specific ones are empty
                  const availableBatches = courseBatches.length > 0 ? courseBatches : batches.filter(b => b.status !== 'completed');

                  return (
                    <tr key={enrollment._id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                      {/* Student */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">
                            {(student.firstName || student.name || 'S').charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 text-sm">
                              {student.firstName || student.name || 'Student'} {student.lastName || ''}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate max-w-[150px]">{student.email}</p>
                            {student.phone && <p className="text-[10px] text-slate-400">{student.phone}</p>}
                          </div>
                        </div>
                      </td>

                      {/* Course */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100">
                            {course.image && <img src={course.image} alt="" className="w-full h-full object-cover" />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-700 truncate max-w-[170px]">{course.title || 'Course'}</p>
                            {course.type && <span className="text-[9px] font-bold uppercase text-slate-400">{course.type}</span>}
                          </div>
                        </div>
                      </td>

                      {/* Enrolled On */}
                      <td className="px-5 py-4">
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <FiCalendar size={11} />
                          {new Date(enrollment.enrolledAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      </td>

                      {/* Progress */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-teal-500 transition-all"
                              style={{ width: `${enrollment.completionPercent || 0}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-semibold text-slate-500">{enrollment.completionPercent || 0}%</span>
                        </div>
                      </td>

                      {/* Batch Assignment */}
                      <td className="px-5 py-4">
                        <div className="relative">
                          <select
                            value={currentBatchId}
                            onChange={(e) => handleBatchAssign(enrollment._id, e.target.value)}
                            disabled={assigning === enrollment._id}
                            className={`w-full px-3 py-2 rounded-lg border text-xs font-semibold outline-none transition appearance-none cursor-pointer pr-8 ${
                              currentBatchId
                                ? 'border-emerald-200 bg-emerald-50/50 text-emerald-700'
                                : 'border-amber-200 bg-amber-50/50 text-amber-700'
                            } focus:ring-2 focus:ring-teal-400/20 focus:border-teal-400 disabled:opacity-50`}
                          >
                            <option value="">— Select Batch —</option>
                            {availableBatches.map(b => (
                              <option key={b._id} value={b._id}>
                                {b.id} — {b.courseName || b.courseId?.title} ({b.status})
                              </option>
                            ))}
                          </select>
                          <FiChevronDown size={12} className="absolute right-2.5 top-2.5 text-slate-400 pointer-events-none" />
                          {assigning === enrollment._id && (
                            <FiLoader size={12} className="absolute right-7 top-2.5 text-teal-500 animate-spin" />
                          )}
                        </div>
                        {batch && (
                          <p className="text-[10px] text-emerald-500 mt-1 flex items-center gap-0.5">
                            <FiCheck size={9} /> Batch: {batch.id || batch.name}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
