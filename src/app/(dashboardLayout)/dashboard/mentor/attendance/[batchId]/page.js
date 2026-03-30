'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  FiArrowLeft, FiLoader, FiCheck, FiX, FiClock, FiSave,
  FiCalendar, FiUsers, FiCheckSquare, FiAlertCircle,
  FiChevronLeft, FiChevronRight,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function AttendanceSheetPage({ params }) {
  const { batchId } = use(params);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [batch, setBatch] = useState(null);
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [classTitle, setClassTitle] = useState('');
  const [records, setRecords] = useState([]);
  const [existingAttendance, setExistingAttendance] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { fetchBatchData(); }, [batchId]);
  useEffect(() => { if (enrolledStudents.length > 0) fetchAttendance(); }, [selectedDate, enrolledStudents]);

  const fetchBatchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [batchRes, studentsRes, historyRes] = await Promise.all([
        fetch(`${API}/batches/my-batches`, { headers }).then(r => r.json()),
        fetch(`${API}/enrollments/mentor-students`, { headers }).then(r => r.json()),
        fetch(`${API}/attendance/history/${batchId}`, { headers }).then(r => r.json()),
      ]);
      const found = (batchRes.data || []).find(b => b._id === batchId);
      setBatch(found || null);
      const batchStudents = (studentsRes.data || []).filter(e => {
        const eBatch = typeof e.batchId === 'object' ? e.batchId?._id : e.batchId;
        return eBatch === batchId;
      });
      setEnrolledStudents(batchStudents);
      setHistory(historyRes.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchAttendance = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/attendance?batchId=${batchId}&date=${selectedDate}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.data) {
        setExistingAttendance(data.data);
        setClassTitle(data.data.classTitle || '');
        // Map existing records
        const recs = enrolledStudents.map(s => {
          const sid = s.studentId?._id || s.studentId;
          const found = data.data.records.find(r => {
            const rid = r.studentId?._id || r.studentId;
            return rid === sid;
          });
          return {
            studentId: sid,
            studentName: `${s.studentId?.firstName || s.studentId?.name || 'Student'} ${s.studentId?.lastName || ''}`.trim(),
            email: s.studentId?.email || '',
            phone: s.studentId?.phoneNumber || '',
            status: found?.status || 'absent',
            note: found?.note || '',
          };
        });
        setRecords(recs);
      } else {
        setExistingAttendance(null);
        setClassTitle('');
        // Init fresh records — all absent
        const recs = enrolledStudents.map(s => ({
          studentId: s.studentId?._id || s.studentId,
          studentName: `${s.studentId?.firstName || s.studentId?.name || 'Student'} ${s.studentId?.lastName || ''}`.trim(),
          email: s.studentId?.email || '',
          phone: s.studentId?.phoneNumber || '',
          status: 'absent',
          note: '',
        }));
        setRecords(recs);
      }
      setSaved(false);
    } catch (err) { console.error(err); }
  };

  const toggleStatus = (idx) => {
    const cycle = ['present', 'absent', 'late', 'excused'];
    const current = records[idx].status;
    const next = cycle[(cycle.indexOf(current) + 1) % cycle.length];
    const updated = [...records];
    updated[idx] = { ...updated[idx], status: next };
    setRecords(updated);
    setSaved(false);
  };

  const setAllPresent = () => {
    setRecords(records.map(r => ({ ...r, status: 'present' })));
    setSaved(false);
  };

  const setAllAbsent = () => {
    setRecords(records.map(r => ({ ...r, status: 'absent' })));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const body = {
        batchId,
        date: selectedDate,
        classTitle,
        records: records.map(r => ({
          studentId: r.studentId,
          status: r.status,
          note: r.note,
        })),
      };
      const res = await fetch(`${API}/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        setSaved(true);
        // refresh history
        const hRes = await fetch(`${API}/attendance/history/${batchId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const hData = await hRes.json();
        setHistory(hData.data || []);
      } else {
        alert('❌ ' + (data.message || 'Failed'));
      }
    } catch (err) { alert('❌ Error'); }
    setSaving(false);
  };

  const changeDate = (offset) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + offset);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const statusConfig = {
    present: { label: 'P', color: 'bg-emerald-500 text-white', ring: 'ring-emerald-200' },
    absent: { label: 'A', color: 'bg-rose-500 text-white', ring: 'ring-rose-200' },
    late: { label: 'L', color: 'bg-amber-500 text-white', ring: 'ring-amber-200' },
    excused: { label: 'E', color: 'bg-blue-500 text-white', ring: 'ring-blue-200' },
  };

  const presentCount = records.filter(r => r.status === 'present').length;
  const absentCount = records.filter(r => r.status === 'absent').length;
  const lateCount = records.filter(r => r.status === 'late').length;
  const excusedCount = records.filter(r => r.status === 'excused').length;
  const totalStudents = records.length;
  const attendancePct = totalStudents > 0 ? Math.round(((presentCount + lateCount) / totalStudents) * 100) : 0;

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><FiLoader className="animate-spin text-teal-500" size={28} /></div>;
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/mentor/attendance"
            className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
            <FiArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-800 outfit flex items-center gap-2">
              <FiCheckSquare size={18} className="text-teal-500" /> Attendance Sheet
            </h1>
            <p className="text-sm text-slate-500">{batch?.name || batch?.courseName} <code className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">{batch?.id}</code></p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowHistory(!showHistory)}
            className={`px-4 py-2.5 text-sm font-medium rounded-lg border transition ${showHistory ? 'bg-teal-50 text-teal-600 border-teal-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>
            <FiCalendar className="inline mr-1.5" size={13} /> History ({history.length})
          </button>
        </div>
      </div>

      {/* Date Selector */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => changeDate(-1)} className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
              <FiChevronLeft size={16} />
            </button>
            <div className="text-center">
              <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
                className="text-lg font-bold text-slate-800 outline-none border-none bg-transparent text-center cursor-pointer" />
              <p className="text-xs text-slate-400">
                {new Date(selectedDate).toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
              </p>
            </div>
            <button onClick={() => changeDate(1)} className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
              <FiChevronRight size={16} />
            </button>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <input type="text" value={classTitle} onChange={e => setClassTitle(e.target.value)}
              placeholder="Class Title (optional)" className="px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400 w-48" />
            {existingAttendance && (
              <span className="text-[10px] font-bold bg-emerald-50 text-emerald-600 px-2 py-1 rounded border border-emerald-200">
                ✓ Saved
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-3 text-center shadow-sm">
          <p className="text-2xl font-bold text-slate-800">{totalStudents}</p>
          <p className="text-[10px] text-slate-400 uppercase font-bold">Total</p>
        </div>
        <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-3 text-center">
          <p className="text-2xl font-bold text-emerald-600">{presentCount}</p>
          <p className="text-[10px] text-emerald-500 uppercase font-bold">Present</p>
        </div>
        <div className="bg-rose-50 rounded-xl border border-rose-200 p-3 text-center">
          <p className="text-2xl font-bold text-rose-500">{absentCount}</p>
          <p className="text-[10px] text-rose-400 uppercase font-bold">Absent</p>
        </div>
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-3 text-center">
          <p className="text-2xl font-bold text-amber-600">{lateCount}</p>
          <p className="text-[10px] text-amber-500 uppercase font-bold">Late</p>
        </div>
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-3 text-center">
          <p className="text-2xl font-bold text-blue-600">{excusedCount}</p>
          <p className="text-[10px] text-blue-500 uppercase font-bold">Excused</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3 text-center shadow-sm">
          <p className={`text-2xl font-bold ${attendancePct >= 75 ? 'text-emerald-600' : attendancePct >= 50 ? 'text-amber-600' : 'text-rose-500'}`}>
            {attendancePct}%
          </p>
          <p className="text-[10px] text-slate-400 uppercase font-bold">Rate</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={setAllPresent}
          className="px-3 py-2 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-lg text-xs font-bold hover:bg-emerald-100 transition">
          ✓ All Present
        </button>
        <button onClick={setAllAbsent}
          className="px-3 py-2 bg-rose-50 text-rose-500 border border-rose-200 rounded-lg text-xs font-bold hover:bg-rose-100 transition">
          ✗ All Absent
        </button>
        <div className="flex items-center gap-2 ml-auto text-[10px] text-slate-400">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500" /> Present</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-rose-500" /> Absent</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-500" /> Late</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-blue-500" /> Excused</span>
          <span className="text-slate-300 ml-1">Click to cycle</span>
        </div>
      </div>

      {/* Attendance Sheet */}
      {records.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <FiAlertCircle className="mx-auto text-slate-300 mb-3" size={36} />
          <h3 className="font-medium text-slate-600">No Students Enrolled</h3>
          <p className="text-sm text-slate-400 mt-1">This batch has no enrolled students yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-sm font-medium text-slate-500 w-12">#</th>
                  <th className="text-left px-5 py-3 text-sm font-medium text-slate-500">Student</th>
                  <th className="text-center px-5 py-3 text-sm font-medium text-slate-500 w-20">Status</th>
                  <th className="text-left px-5 py-3 text-sm font-medium text-slate-500 w-44">Note</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec, idx) => {
                  const sc = statusConfig[rec.status];
                  return (
                    <tr key={rec.studentId} className={`border-b border-slate-50 transition ${
                      rec.status === 'present' ? 'bg-emerald-50/20' :
                      rec.status === 'absent' ? 'bg-rose-50/20' :
                      rec.status === 'late' ? 'bg-amber-50/20' : 'bg-blue-50/20'
                    } hover:bg-slate-50/50`}>
                      <td className="px-5 py-3">
                        <span className="text-xs font-bold text-slate-400">{String(idx + 1).padStart(2, '0')}</span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {rec.studentName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-700 truncate">{rec.studentName}</p>
                            <p className="text-[10px] text-slate-400 truncate">{rec.email || rec.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <button onClick={() => toggleStatus(idx)}
                          className={`w-10 h-10 rounded-xl ${sc.color} font-bold text-base shadow-sm hover:scale-110 ring-2 ${sc.ring} transition-all duration-150`}>
                          {sc.label}
                        </button>
                      </td>
                      <td className="px-5 py-3">
                        <input type="text" value={rec.note} placeholder="—"
                          onChange={e => {
                            const updated = [...records];
                            updated[idx] = { ...updated[idx], note: e.target.value };
                            setRecords(updated);
                          }}
                          className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs outline-none focus:border-teal-400 bg-white/80" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Save Button — Sticky */}
      {records.length > 0 && (
        <div className="sticky bottom-4 flex justify-center z-10">
          <button onClick={handleSave} disabled={saving}
            className={`flex items-center gap-2 px-10 py-3.5 rounded-2xl text-sm font-bold shadow-2xl transition-all duration-300 ${
              saved
                ? 'bg-emerald-500 text-white shadow-emerald-500/30'
                : 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white hover:shadow-teal-500/40 hover:-translate-y-0.5'
            } disabled:opacity-50`}>
            {saving ? <FiLoader className="animate-spin" size={16} /> :
             saved ? <FiCheck size={16} /> : <FiSave size={16} />}
            {saving ? 'Saving...' : saved ? 'Attendance Saved ✓' : 'Save Attendance'}
          </button>
        </div>
      )}

      {/* History Panel */}
      {showHistory && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-700">📅 Attendance History</h3>
          </div>
          {history.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">No attendance records yet.</div>
          ) : (
            <div className="divide-y divide-slate-50">
              {history.map(h => {
                const pCount = h.records.filter(r => r.status === 'present').length;
                const total = h.records.length;
                const pct = total > 0 ? Math.round((pCount / total) * 100) : 0;
                return (
                  <button key={h._id}
                    onClick={() => setSelectedDate(new Date(h.date).toISOString().split('T')[0])}
                    className="w-full flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition text-left">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                        pct >= 75 ? 'bg-emerald-50 text-emerald-600' :
                        pct >= 50 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-500'
                      }`}>
                        {pct}%
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-700">
                          {new Date(h.date).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                        <p className="text-[10px] text-slate-400">{h.classTitle || ''} • {pCount}/{total} present</p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded">{pCount}P</span>
                      <span className="text-[10px] font-bold text-rose-400 bg-rose-50 px-1.5 py-0.5 rounded">{total - pCount}A</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
