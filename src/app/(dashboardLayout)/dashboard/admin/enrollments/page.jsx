'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FiLoader, FiUsers, FiSearch, FiBook, FiCheck,
  FiCalendar, FiHash, FiChevronDown,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';

const STUDENT_STATUSES = ['active', 'completed', 'dropout', 'inactive'];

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
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBatchAssign = async (enrollmentId, batchId) => {
    setAssigning(enrollmentId);
    try {
      const res = await fetch(`${API}/enrollments/${enrollmentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ batchId }),
      });
      const data = await res.json();
      if (data.success) {
        setEnrollments(prev =>
          prev.map(e => e._id === enrollmentId ? { ...e, batchId: batches.find(b => b._id === batchId) || batchId } : e)
        );
      } else {
        alert(data.message || 'Error');
      }
    } catch (err) {
      alert('Error assigning batch');
    } finally {
      setAssigning(null);
    }
  };

  const handleStatusUpdate = async (enrollmentId, newStatus) => {
    try {
      const res = await fetch(`${API}/enrollments/${enrollmentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ studentStatus: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setEnrollments(prev =>
          prev.map(e => e._id === enrollmentId ? { ...e, studentStatus: newStatus } : e)
        );
      }
    } catch (err) {
      alert('Error updating status');
    }
  };

  const getBatchesForCourse = (courseId) => {
    const courseBatches = batches.filter(b => {
      const bCourseId = typeof b.courseId === 'object' ? b.courseId?._id : b.courseId;
      return bCourseId === courseId;
    });
    return courseBatches.length > 0 ? courseBatches : batches.filter(b => b.status !== 'completed');
  };

  const getStudentStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-emerald-50 text-emerald-600 border-emerald-300';
      case 'completed': return 'bg-blue-50 text-blue-600 border-blue-300';
      case 'dropout': return 'bg-red-50 text-red-500 border-red-300';
      case 'inactive': return 'bg-slate-100 text-slate-500 border-slate-300';
      default: return 'bg-emerald-50 text-emerald-600 border-emerald-300';
    }
  };

  const totalEnrolled = enrollments.length;
  const withBatch = enrollments.filter(e => e.batchId).length;
  const withoutBatch = totalEnrolled - withBatch;
  const courseSet = new Map();
  enrollments.forEach(e => { if (e.courseId?._id) courseSet.set(e.courseId._id, e.courseId.title); });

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
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Enrollments</h1>
        <p className="text-sm text-slate-500 mt-0.5">Active students — manage batches & track progress</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Enrolled', value: totalEnrolled, icon: FiUsers, color: 'text-teal-600', bg: 'bg-teal-50' },
          { label: 'Batch Assigned', value: withBatch, icon: FiCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'No Batch', value: withoutBatch, icon: FiHash, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Courses', value: courseSet.size, icon: FiBook, color: 'text-blue-600', bg: 'bg-blue-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                <s.icon size={18} className={s.color} />
              </div>
              <div>
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-3 text-slate-400" size={16} />
          <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student or course..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200/60 text-sm focus:border-teal-400 outline-none bg-white shadow-sm" />
        </div>
        <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
          {['all', 'unassigned', 'assigned'].map(s => (
            <button key={s} onClick={() => setFilterBatch(s)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize transition ${filterBatch === s ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/60 p-16 text-center shadow-sm">
          <FiUsers className="mx-auto text-slate-300 mb-3" size={36} />
          <h3 className="font-semibold text-slate-600">No Enrollments Found</h3>
          <p className="text-sm text-slate-400 mt-1">Active enrollments will appear here after orders are approved.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100">
                  <th className="text-left px-4 py-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">Student</th>
                  <th className="text-left px-4 py-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">Course</th>
                  <th className="text-left px-4 py-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">Enrolled</th>
                  <th className="text-center px-4 py-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">Progress</th>
                  <th className="text-center px-4 py-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">Batch</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(enrollment => {
                  const student = enrollment.studentId || {};
                  const course = enrollment.courseId || {};
                  const batch = typeof enrollment.batchId === 'object' ? enrollment.batchId : null;
                  const currentBatchId = batch?._id || (typeof enrollment.batchId === 'string' ? enrollment.batchId : '');
                  const availableBatches = getBatchesForCourse(course._id);
                  const studentName = `${student.firstName || student.name || 'Student'} ${student.lastName || ''}`.trim();
                  const studentStatus = enrollment.studentStatus || 'active';

                  return (
                    <tr key={enrollment._id} className="border-b border-slate-50 hover:bg-slate-50/40 transition">
                      {/* Student */}
                      <td className="px-4 py-3">
                        <Link href={`/dashboard/admin/user/${student._id || ''}`} className="flex items-center gap-2 group">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white text-[11px] font-semibold flex-shrink-0">
                            {studentName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[13px] text-slate-700 group-hover:text-teal-600 transition truncate max-w-[150px]">
                              {studentName}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate max-w-[150px]">{student.email}</p>
                          </div>
                        </Link>
                      </td>

                      {/* Course */}
                      <td className="px-4 py-3">
                        <p className="text-[13px] text-slate-700 truncate max-w-[180px]">{course.title || 'Course'}</p>
                        {course.type && <span className="text-[10px] text-slate-400 uppercase">{course.type}</span>}
                      </td>

                      {/* Enrolled */}
                      <td className="px-4 py-3">
                        <span className="text-[13px] text-slate-500">
                          {new Date(enrollment.enrolledAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      </td>

                      {/* Progress */}
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <div className="w-14 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full rounded-full bg-teal-500 transition-all" style={{ width: `${enrollment.completionPercent || 0}%` }} />
                          </div>
                          <span className="text-[12px] text-slate-500">{enrollment.completionPercent || 0}%</span>
                        </div>
                      </td>

                      {/* Student Status */}
                      <td className="px-4 py-3 text-center">
                        <div className="relative inline-block">
                          <select
                            value={studentStatus}
                            onChange={(e) => handleStatusUpdate(enrollment._id, e.target.value)}
                            className={`appearance-none px-2.5 py-1 pr-6 rounded-md text-[11px] font-medium border cursor-pointer outline-none ${getStudentStatusColor(studentStatus)}`}
                          >
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                            <option value="dropout">Dropout</option>
                            <option value="inactive">Inactive</option>
                          </select>
                          <FiChevronDown size={9} className="absolute right-1.5 top-[7px] pointer-events-none opacity-40" />
                        </div>
                      </td>

                      {/* Batch */}
                      <td className="px-4 py-3">
                        {currentBatchId ? (
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-600 text-[11px] font-medium border border-emerald-200">
                              <FiCheck size={10} />
                              {batch?.name || batch?.id || 'Assigned'}
                            </span>
                            <div className="relative">
                              <select
                                value={currentBatchId}
                                onChange={(e) => handleBatchAssign(enrollment._id, e.target.value)}
                                disabled={assigning === enrollment._id}
                                className="appearance-none w-6 h-6 rounded cursor-pointer text-slate-400 hover:text-teal-500 hover:bg-teal-50 transition text-center outline-none disabled:opacity-50 border-0 bg-transparent"
                                title="Change batch"
                              >
                                <option value="">Remove</option>
                                {availableBatches.map(b => (
                                  <option key={b._id} value={b._id}>
                                    {b.name || b.id} — {b.courseName || b.courseId?.title}
                                  </option>
                                ))}
                              </select>
                              <FiChevronDown size={10} className="absolute right-0 top-2 pointer-events-none text-slate-300" />
                            </div>
                          </div>
                        ) : (
                          <div className="relative">
                            <select
                              value=""
                              onChange={(e) => handleBatchAssign(enrollment._id, e.target.value)}
                              disabled={assigning === enrollment._id}
                              className="appearance-none w-full px-2.5 py-1.5 pr-7 rounded-md border border-slate-200 bg-slate-50 text-[12px] text-slate-500 outline-none cursor-pointer hover:border-teal-300 focus:border-teal-400 focus:ring-1 focus:ring-teal-400/20 transition disabled:opacity-50"
                            >
                              <option value="">Select batch...</option>
                              {availableBatches.map(b => (
                                <option key={b._id} value={b._id}>
                                  {b.name || b.id} — {b.courseName || b.courseId?.title}
                                </option>
                              ))}
                            </select>
                            <FiChevronDown size={10} className="absolute right-2 top-[9px] text-slate-300 pointer-events-none" />
                            {assigning === enrollment._id && <FiLoader size={10} className="absolute right-6 top-[9px] text-teal-500 animate-spin" />}
                          </div>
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

