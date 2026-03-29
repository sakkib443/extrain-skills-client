'use client';

import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiLoader, FiX, FiCalendar, FiUsers, FiCheckCircle, FiClock, FiEye, FiAward } from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';
const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` });

export default function AdminAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [gradingAssignment, setGradingAssignment] = useState(null);
  const [gradingSubmission, setGradingSubmission] = useState(null);
  const [gradeForm, setGradeForm] = useState({ marks: 0, feedback: '' });

  const [form, setForm] = useState({
    title: '', description: '', courseId: '', totalMarks: 100,
    deadline: '', instructions: '', isPublished: false,
  });

  useEffect(() => { loadAll(); loadCourses(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/assignments`, { headers: headers() });
      const data = await res.json();
      setAssignments(data.success ? data.data || [] : []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const loadCourses = async () => {
    try {
      const res = await fetch(`${API}/courses?status=all`, { headers: headers() });
      const data = await res.json();
      setCourses(data.data || []);
    } catch (e) { console.error(e); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editing ? `${API}/assignments/${editing._id}` : `${API}/assignments`;
    const method = editing ? 'PATCH' : 'POST';
    const res = await fetch(url, { method, headers: headers(), body: JSON.stringify(form) });
    const data = await res.json();
    if (data.success) { setShowModal(false); setEditing(null); loadAll(); }
    else alert(data.message);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete?')) return;
    await fetch(`${API}/assignments/${id}`, { method: 'DELETE', headers: headers() });
    loadAll();
  };

  const togglePublish = async (a) => {
    await fetch(`${API}/assignments/${a._id}`, { method: 'PATCH', headers: headers(), body: JSON.stringify({ isPublished: !a.isPublished }) });
    loadAll();
  };

  const loadSubmissions = async (a) => {
    setGradingAssignment(a);
    const res = await fetch(`${API}/assignments/${a._id}/submissions`, { headers: headers() });
    const data = await res.json();
    setSubmissions(data.success ? data.data || [] : []);
  };

  const handleGrade = async () => {
    const res = await fetch(`${API}/assignments/submissions/${gradingSubmission._id}/grade`, {
      method: 'PATCH', headers: headers(),
      body: JSON.stringify(gradeForm),
    });
    const data = await res.json();
    if (data.success) {
      setGradingSubmission(null);
      loadSubmissions(gradingAssignment);
    } else alert(data.message);
  };

  const isOverdue = (d) => new Date() > new Date(d);

  if (loading) return <div className="p-6 min-h-screen bg-slate-50 flex items-center justify-center"><FiLoader className="animate-spin text-[#41bfb8]" size={30} /></div>;

  // ── Grading View ──
  if (gradingAssignment) {
    return (
      <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
        <button onClick={() => setGradingAssignment(null)} className="text-sm text-[#41bfb8] mb-2 hover:underline">← Back</button>
        <h1 className="text-2xl font-bold text-slate-900 mb-1">{gradingAssignment.title}</h1>
        <p className="text-sm text-slate-500 mb-6">Total: {gradingAssignment.totalMarks} marks • {submissions.length} submissions</p>

        <div className="space-y-3">
          {submissions.length === 0 ? (
            <div className="bg-white rounded-xl border p-12 text-center"><p className="text-slate-500">No submissions yet</p></div>
          ) : submissions.map(s => (
            <div key={s._id} className="bg-white rounded-xl border p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-800">{s.studentId?.firstName} {s.studentId?.lastName}</p>
                  <p className="text-xs text-slate-500">{s.studentId?.email} • Submitted: {new Date(s.submittedAt).toLocaleDateString()}</p>
                  {s.fileUrl && <a href={s.fileUrl} target="_blank" rel="noopener" className="text-xs text-[#41bfb8] hover:underline mt-1 block">📎 View File</a>}
                  {s.text && <p className="text-xs text-slate-600 mt-1 bg-slate-50 p-2 rounded">{s.text.substring(0, 200)}...</p>}
                </div>
                <div className="text-right">
                  {s.status === 'graded' ? (
                    <div>
                      <p className="text-lg font-bold text-emerald-600">{s.marks}/{gradingAssignment.totalMarks}</p>
                      <p className="text-xs text-slate-500">Graded</p>
                    </div>
                  ) : (
                    <button onClick={() => { setGradingSubmission(s); setGradeForm({ marks: 0, feedback: '' }); }}
                      className="px-4 py-2 bg-[#41bfb8] text-white rounded-lg text-sm font-bold"><FiAward className="inline mr-1" /> Grade</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Grade Modal */}
        {gradingSubmission && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6">
              <h2 className="font-bold text-slate-800 mb-4">Grade: {gradingSubmission.studentId?.firstName}</h2>
              {gradingSubmission.text && <div className="bg-slate-50 p-3 rounded-lg mb-4 text-sm text-slate-700 max-h-40 overflow-y-auto">{gradingSubmission.text}</div>}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Marks (out of {gradingAssignment.totalMarks})</label>
                  <input type="number" value={gradeForm.marks} onChange={e => setGradeForm({...gradeForm, marks: Number(e.target.value)})}
                    max={gradingAssignment.totalMarks} min={0} className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Feedback</label>
                  <textarea value={gradeForm.feedback} onChange={e => setGradeForm({...gradeForm, feedback: e.target.value})}
                    rows={3} className="w-full px-3 py-2 border rounded-lg text-sm resize-none" />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={() => setGradingSubmission(null)} className="flex-1 py-2 border rounded-xl text-sm font-bold text-slate-600">Cancel</button>
                <button onClick={handleGrade} className="flex-1 py-2 bg-[#41bfb8] text-white rounded-xl text-sm font-bold">Submit Grade</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── Main List ──
  return (
    <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-3xl font-bold text-slate-900 outfit">Assignments</h1></div>
        <button onClick={() => { setForm({ title: '', description: '', courseId: '', totalMarks: 100, deadline: '', instructions: '', isPublished: false }); setEditing(null); setShowModal(true); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white rounded-xl font-bold text-sm"><FiPlus /> New Assignment</button>
      </div>

      <div className="space-y-3">
        {assignments.length === 0 ? (
          <div className="bg-white rounded-2xl border p-16 text-center"><p className="text-slate-500">No assignments yet</p></div>
        ) : assignments.map(a => (
          <div key={a._id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-slate-800">{a.title}</h3>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${a.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {a.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{a.courseId?.title}</p>
                <div className="flex gap-3 mt-1 text-xs text-slate-400">
                  <span><FiAward className="inline mr-1" />{a.totalMarks} marks</span>
                  <span className={isOverdue(a.deadline) ? 'text-red-500' : ''}>
                    <FiCalendar className="inline mr-1" />Deadline: {new Date(a.deadline).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => loadSubmissions(a)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="View Submissions"><FiUsers size={16} /></button>
                <button onClick={() => togglePublish(a)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg">{a.isPublished ? <FiX size={16} /> : <FiCheckCircle size={16} />}</button>
                <button onClick={() => handleDelete(a._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><FiTrash2 size={16} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-bold text-slate-800">{editing ? 'Edit' : 'New'} Assignment</h2>
              <button onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="block text-xs font-bold text-slate-600 mb-1">Title*</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              <div><label className="block text-xs font-bold text-slate-600 mb-1">Course*</label>
                <select value={form.courseId} onChange={e => setForm({...form, courseId: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm">
                  <option value="">Select Course</option>{courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select></div>
              <div><label className="block text-xs font-bold text-slate-600 mb-1">Description*</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} required rows={3} className="w-full px-3 py-2 border rounded-lg text-sm resize-none" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Total Marks</label>
                  <input type="number" value={form.totalMarks} onChange={e => setForm({...form, totalMarks: Number(e.target.value)})} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Deadline*</label>
                  <input type="date" value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              </div>
              <div><label className="block text-xs font-bold text-slate-600 mb-1">Instructions</label>
                <textarea value={form.instructions} onChange={e => setForm({...form, instructions: e.target.value})} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm resize-none" /></div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 border rounded-xl text-sm font-bold text-slate-600">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#41bfb8] text-white rounded-xl text-sm font-bold">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
