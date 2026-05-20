'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FiPlus, FiLoader, FiTrash2, FiEdit2, FiUsers,
  FiCalendar, FiSearch, FiFilter, FiBook, FiHash, FiClock, FiCheck, FiUser,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function AllBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editModal, setEditModal] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [mentors, setMentors] = useState([]);

  const WEEKDAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  // Assign batch modal
  const [assignModal, setAssignModal] = useState(false);
  const [unassigned, setUnassigned] = useState([]);
  const [selectedEnrollment, setSelectedEnrollment] = useState('');
  const [selectedBatchForAssign, setSelectedBatchForAssign] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const [batchRes, enrollRes, mentorRes] = await Promise.all([
        fetch(`${API}/batches`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/enrollments/all`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/mentors`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const batchData = await batchRes.json();
      const enrollData = await enrollRes.json();
      const mentorData = await mentorRes.json();

      setBatches(batchData.data || []);
      const allEnroll = enrollData.data || [];
      setEnrollments(allEnroll);
      setUnassigned(allEnroll.filter(e => !e.batchId && e.status === 'active'));
      setMentors(Array.isArray(mentorData) ? mentorData : (mentorData.data || []));
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (batchId) => {
    if (!confirm('Are you sure you want to delete this batch?')) return;
    const token = localStorage.getItem('token');
    try {
      await fetch(`${API}/batches/${batchId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      loadData();
    } catch (err) {
      alert('Error deleting batch');
    }
  };

  const handleEdit = async () => {
    if (!editForm.id || !editForm.id.trim()) {
      alert('Batch ID cannot be empty');
      return;
    }
    setSaving(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API}/batches/${editModal.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...editForm, id: editForm.id.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setEditModal(null);
        loadData();
      } else {
        alert(data.message || 'Error updating');
      }
    } catch (err) {
      alert('Error updating batch');
    } finally {
      setSaving(false);
    }
  };

  const handleAssignBatch = async () => {
    if (!selectedEnrollment || !selectedBatchForAssign) {
      alert('Please select both student and batch');
      return;
    }
    setSaving(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API}/enrollments/${selectedEnrollment}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ batchId: selectedBatchForAssign }),
      });
      const data = await res.json();
      if (data.success) {
        setAssignModal(false);
        setSelectedEnrollment('');
        setSelectedBatchForAssign('');
        loadData();
        alert('Batch assigned successfully!');
      } else {
        alert(data.message || 'Error assigning batch');
      }
    } catch (err) {
      alert('Error assigning batch');
    } finally {
      setSaving(false);
    }
  };

  // Get student count per batch
  const getStudentCount = (batchId) => {
    return enrollments.filter(e => {
      const eBatch = typeof e.batchId === 'object' ? e.batchId?._id : e.batchId;
      return eBatch === batchId;
    }).length;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'completed': return 'bg-slate-50 text-slate-600 border-slate-200';
      case 'upcoming': return 'bg-blue-50 text-blue-700 border-blue-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const filteredBatches = batches.filter(b => {
    const matchSearch = b.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.courseName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === 'all' || b.status === filterStatus;
    return matchSearch && matchStatus;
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
          <h1 className="text-2xl font-bold text-slate-900">All Batches</h1>
          <p className="text-sm text-slate-500 mt-0.5">{batches.length} batches • {unassigned.length} unassigned students</p>
        </div>
        <div className="flex gap-2">
          {unassigned.length > 0 && (
            <button
              onClick={() => setAssignModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-sm font-semibold hover:bg-amber-100 transition"
            >
              <FiUsers size={15} />
              Assign Students ({unassigned.length})
            </button>
          )}
          <Link
            href="/dashboard/admin/batch/create"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 text-white text-sm font-bold hover:bg-teal-600 transition shadow-sm"
          >
            <FiPlus size={15} />
            Create Batch
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Search batches..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200/60 text-sm focus:border-teal-400 outline-none bg-white shadow-sm"
          />
        </div>
        <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
          {['all', 'active', 'upcoming', 'completed'].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${filterStatus === s ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <p className="text-2xl font-bold text-slate-900">{batches.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Total Batches</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <p className="text-2xl font-bold text-emerald-600">{batches.filter(b => b.status === 'active').length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Active</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <p className="text-2xl font-bold text-blue-600">{batches.filter(b => b.status === 'upcoming').length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Upcoming</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-sm">
          <p className="text-2xl font-bold text-amber-600">{unassigned.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Unassigned Students</p>
        </div>
      </div>

      {/* Batch Table */}
      <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
        {filteredBatches.length === 0 ? (
          <div className="p-16 text-center">
            <FiBook className="mx-auto text-slate-300 mb-4" size={40} />
            <h3 className="text-lg font-bold text-slate-700 mb-1">No Batches Found</h3>
            <p className="text-sm text-slate-500">Create your first batch to get started.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
                <th className="text-left px-5 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Batch ID</th>
                <th className="text-left px-5 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Course</th>
                <th className="text-center px-5 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Students</th>
                <th className="text-center px-5 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Duration</th>
                <th className="text-center px-5 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="text-center px-5 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBatches.map(batch => {
                const studentCount = getStudentCount(batch._id);
                return (
                  <tr key={batch._id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center">
                          <FiHash size={14} className="text-teal-600" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{batch.id}</p>
                          {batch.name && <p className="text-[11px] text-slate-400 truncate max-w-[150px]">{batch.name}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-700 truncate max-w-[200px]">
                        {batch.courseId?.title || batch.courseName}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-1 text-slate-700 font-semibold">
                        <FiUsers size={13} className="text-slate-400" /> {studentCount}/{batch.maxStudents || 50}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center text-slate-500">
                      <div className="text-[11px]">
                        <span>{batch.startDate ? new Date(batch.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }) : '-'}</span>
                        <span className="mx-1">→</span>
                        <span>{batch.endDate ? new Date(batch.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }) : '-'}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase border ${getStatusColor(batch.status)}`}>
                        {batch.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => {
                            setEditModal(batch);
                            setEditForm({
                              id: batch.id || '',
                              name: batch.name || '',
                              status: batch.status,
                              maxStudents: batch.maxStudents || 50,
                              startDate: batch.startDate?.split('T')[0] || '',
                              endDate: batch.endDate?.split('T')[0] || '',
                              mentorId: (typeof batch.mentorId === 'object' ? batch.mentorId?._id : batch.mentorId) || '',
                              classTime: batch.classTime || '',
                              classDays: batch.classDays || [],
                            });
                          }}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-teal-600 hover:bg-teal-50 transition"
                          title="Edit"
                        >
                          <FiEdit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(batch.id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          title="Delete"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setEditModal(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-800 mb-4">Edit Batch: {editModal.id}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Batch ID *</label>
                <input value={editForm.id || ''} onChange={e => setEditForm({ ...editForm, id: e.target.value })}
                  placeholder="e.g., WEB-01"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:border-teal-400 outline-none font-mono uppercase" />
                <p className="text-[10px] text-slate-400 mt-1">Manually set. Changing this updates the unique batch identifier.</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Batch Name</label>
                <input value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:border-teal-400 outline-none" />
              </div>
              {/* Mentor */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Mentor</label>
                <select value={editForm.mentorId || ''} onChange={e => setEditForm({ ...editForm, mentorId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:border-violet-400 outline-none bg-white">
                  <option value="">No Mentor</option>
                  {mentors.map(m => (
                    <option key={m._id} value={m._id}>{m.name} — {m.designation || m.subject || ''}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Start Date</label>
                  <input type="date" value={editForm.startDate} onChange={e => setEditForm({ ...editForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:border-teal-400 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">End Date</label>
                  <input type="date" value={editForm.endDate} onChange={e => setEditForm({ ...editForm, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:border-teal-400 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                  <select value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:border-teal-400 outline-none bg-white">
                    <option value="upcoming">Upcoming</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Max Students</label>
                  <input type="number" value={editForm.maxStudents} onChange={e => setEditForm({ ...editForm, maxStudents: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:border-teal-400 outline-none" />
                </div>
              </div>
              {/* Class Time */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Class Time</label>
                <input value={editForm.classTime || ''} onChange={e => setEditForm({ ...editForm, classTime: e.target.value })}
                  placeholder="e.g., 09:00 PM - 11:00 PM"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:border-amber-400 outline-none" />
              </div>
              {/* Class Days */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Class Days</label>
                <div className="flex flex-wrap gap-1.5">
                  {WEEKDAYS.map(day => {
                    const isSelected = (editForm.classDays || []).includes(day);
                    return (
                      <button key={day} type="button"
                        onClick={() => setEditForm(prev => ({
                          ...prev,
                          classDays: isSelected
                            ? (prev.classDays || []).filter(d => d !== day)
                            : [...(prev.classDays || []), day],
                        }))}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition border ${
                          isSelected
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-amber-300'
                        }`}>
                        {isSelected && <FiCheck size={10} className="inline mr-0.5" />}
                        {day.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setEditModal(null)} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition">Cancel</button>
              <button onClick={handleEdit} disabled={saving} className="flex-1 py-2.5 bg-teal-500 text-white rounded-xl text-sm font-bold disabled:opacity-50 hover:bg-teal-600 transition">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Batch Modal */}
      {assignModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setAssignModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-800 mb-1">Assign Student to Batch</h2>
            <p className="text-sm text-slate-500 mb-4">{unassigned.length} students without a batch</p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Select Student</label>
                <select
                  value={selectedEnrollment}
                  onChange={e => setSelectedEnrollment(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-teal-400 outline-none bg-white"
                >
                  <option value="">Choose student...</option>
                  {unassigned.map(e => (
                    <option key={e._id} value={e._id}>
                      {e.studentId?.firstName || e.studentId?.name || 'Student'} — {e.courseId?.title || 'Course'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Select Batch</label>
                <select
                  value={selectedBatchForAssign}
                  onChange={e => setSelectedBatchForAssign(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-teal-400 outline-none bg-white"
                >
                  <option value="">Choose batch...</option>
                  {batches.filter(b => b.status !== 'completed').map(b => (
                    <option key={b._id} value={b._id}>
                      {b.id} — {b.courseName} ({b.status})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setAssignModal(false)} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition">Cancel</button>
              <button onClick={handleAssignBatch} disabled={saving} className="flex-1 py-2.5 bg-teal-500 text-white rounded-xl text-sm font-bold disabled:opacity-50 hover:bg-teal-600 transition">
                {saving ? 'Assigning...' : 'Assign Batch'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
