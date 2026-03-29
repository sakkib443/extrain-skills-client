'use client';

import React, { useState, useEffect } from 'react';
import {
  FiPlus, FiEdit2, FiTrash2, FiLoader, FiEye, FiCheck,
  FiX, FiClock, FiAward, FiList, FiSearch,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';
const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` });

export default function AdminExamsPage() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [courses, setCourses] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingQ, setEditingQ] = useState(null);

  const [form, setForm] = useState({
    title: '', description: '', courseId: '', type: 'mcq',
    duration: 30, totalMarks: 100, passingMarks: 40,
    scheduledDate: '', scheduledTime: '', maxAttempts: 1,
    allowReview: true, shuffleQuestions: false,
  });

  const [qForm, setQForm] = useState({
    questionText: '', questionType: 'mcq', marks: 1, explanation: '',
    options: [{ text: '', isCorrect: false }, { text: '', isCorrect: false }, { text: '', isCorrect: false }, { text: '', isCorrect: false }],
    correctAnswer: '',
  });

  useEffect(() => { loadExams(); loadCourses(); }, []);

  const loadExams = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/exams`, { headers: headers() });
      const data = await res.json();
      setExams(data.success ? data.data || [] : []);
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

  const handleSubmitExam = async (e) => {
    e.preventDefault();
    const url = editing ? `${API}/exams/${editing._id}` : `${API}/exams`;
    const method = editing ? 'PATCH' : 'POST';
    const res = await fetch(url, { method, headers: headers(), body: JSON.stringify(form) });
    const data = await res.json();
    if (data.success) { setShowModal(false); setEditing(null); loadExams(); }
    else alert(data.message);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this exam?')) return;
    await fetch(`${API}/exams/${id}`, { method: 'DELETE', headers: headers() });
    loadExams();
  };

  const togglePublish = async (exam) => {
    await fetch(`${API}/exams/${exam._id}`, {
      method: 'PATCH', headers: headers(),
      body: JSON.stringify({ isPublished: !exam.isPublished }),
    });
    loadExams();
  };

  // Questions
  const loadQuestions = async (examId) => {
    const res = await fetch(`${API}/exams/${examId}/questions`, { headers: headers() });
    const data = await res.json();
    setQuestions(data.success ? data.data || [] : []);
  };

  const openExamDetail = async (exam) => {
    setSelectedExam(exam);
    await loadQuestions(exam._id);
  };

  const handleSubmitQuestion = async (e) => {
    e.preventDefault();
    const payload = { ...qForm };
    if (qForm.questionType === 'mcq') delete payload.correctAnswer;
    else delete payload.options;

    const url = editingQ ? `${API}/exams/questions/${editingQ._id}` : `${API}/exams/${selectedExam._id}/questions`;
    const method = editingQ ? 'PATCH' : 'POST';
    const res = await fetch(url, { method, headers: headers(), body: JSON.stringify(payload) });
    const data = await res.json();
    if (data.success) {
      setShowQuestionModal(false); setEditingQ(null);
      resetQForm(); loadQuestions(selectedExam._id);
    } else alert(data.message);
  };

  const deleteQuestion = async (qId) => {
    if (!confirm('Delete?')) return;
    await fetch(`${API}/exams/questions/${qId}`, { method: 'DELETE', headers: headers() });
    loadQuestions(selectedExam._id);
  };

  const resetQForm = () => setQForm({
    questionText: '', questionType: 'mcq', marks: 1, explanation: '',
    options: [{ text: '', isCorrect: false }, { text: '', isCorrect: false }, { text: '', isCorrect: false }, { text: '', isCorrect: false }],
    correctAnswer: '',
  });

  if (loading) return <div className="p-6 min-h-screen bg-slate-50 flex items-center justify-center"><FiLoader className="animate-spin text-[#41bfb8]" size={30} /></div>;

  // ── Exam Detail View ──
  if (selectedExam) {
    return (
      <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
        <div className="flex items-center justify-between mb-8">
          <div>
            <button onClick={() => setSelectedExam(null)} className="text-sm text-[#41bfb8] mb-2 hover:underline">← Back to Exams</button>
            <h1 className="text-2xl font-bold text-slate-900">{selectedExam.title}</h1>
            <p className="text-sm text-slate-500">{selectedExam.type.toUpperCase()} • {selectedExam.duration}min • {selectedExam.totalMarks} marks</p>
          </div>
          <button onClick={() => { resetQForm(); setEditingQ(null); setShowQuestionModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-[#41bfb8] text-white rounded-xl text-sm font-bold"><FiPlus /> Add Question</button>
        </div>

        <div className="space-y-3">
          {questions.length === 0 ? (
            <div className="bg-white rounded-xl border p-12 text-center">
              <p className="text-slate-500">No questions yet. Add your first question!</p>
            </div>
          ) : questions.map((q, idx) => (
            <div key={q._id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="text-xs text-[#41bfb8] font-bold mb-1">Q{idx + 1} • {q.marks} marks • {q.questionType}</p>
                  <p className="text-sm font-bold text-slate-800">{q.questionText}</p>
                  {q.questionType === 'mcq' && q.options && (
                    <div className="mt-2 space-y-1">
                      {q.options.map((opt, i) => (
                        <div key={i} className={`text-xs px-3 py-1.5 rounded-lg ${opt.isCorrect ? 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-200' : 'bg-slate-50 text-slate-600'}`}>
                          {String.fromCharCode(65 + i)}. {opt.text} {opt.isCorrect && '✓'}
                        </div>
                      ))}
                    </div>
                  )}
                  {q.explanation && <p className="text-xs text-slate-400 mt-2">💡 {q.explanation}</p>}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEditingQ(q); setQForm({ ...q, options: q.options || [{ text: '', isCorrect: false }, { text: '', isCorrect: false }, { text: '', isCorrect: false }, { text: '', isCorrect: false }] }); setShowQuestionModal(true); }} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg"><FiEdit2 size={14} /></button>
                  <button onClick={() => deleteQuestion(q._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><FiTrash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Question Modal */}
        {showQuestionModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-xl max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between px-6 py-4 border-b">
                <h2 className="font-bold text-slate-800">{editingQ ? 'Edit' : 'Add'} Question</h2>
                <button onClick={() => { setShowQuestionModal(false); setEditingQ(null); }}><FiX size={20} /></button>
              </div>
              <form onSubmit={handleSubmitQuestion} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Type</label>
                    <select value={qForm.questionType} onChange={e => setQForm({...qForm, questionType: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm">
                      <option value="mcq">MCQ</option><option value="written">Written</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Marks</label>
                    <input type="number" value={qForm.marks} onChange={e => setQForm({...qForm, marks: Number(e.target.value)})} min={1} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Question*</label>
                  <textarea value={qForm.questionText} onChange={e => setQForm({...qForm, questionText: e.target.value})} required rows={2} className="w-full px-3 py-2 border rounded-lg text-sm resize-none" />
                </div>
                {qForm.questionType === 'mcq' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-2">Options (click ✓ for correct)</label>
                    {qForm.options.map((opt, i) => (
                      <div key={i} className="flex items-center gap-2 mb-2">
                        <button type="button" onClick={() => {
                          const opts = qForm.options.map((o, j) => ({ ...o, isCorrect: j === i }));
                          setQForm({...qForm, options: opts});
                        }} className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${opt.isCorrect ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-slate-400'}`}>
                          {opt.isCorrect ? '✓' : String.fromCharCode(65 + i)}
                        </button>
                        <input value={opt.text} onChange={e => {
                          const opts = [...qForm.options];
                          opts[i] = { ...opts[i], text: e.target.value };
                          setQForm({...qForm, options: opts});
                        }} placeholder={`Option ${String.fromCharCode(65 + i)}`} className="flex-1 px-3 py-2 border rounded-lg text-sm" />
                      </div>
                    ))}
                  </div>
                )}
                {qForm.questionType === 'written' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Guide Answer (for grading)</label>
                    <textarea value={qForm.correctAnswer} onChange={e => setQForm({...qForm, correctAnswer: e.target.value})} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm resize-none" />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Explanation (shown after exam)</label>
                  <input value={qForm.explanation} onChange={e => setQForm({...qForm, explanation: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => { setShowQuestionModal(false); setEditingQ(null); }} className="flex-1 py-2 border rounded-xl text-sm font-bold text-slate-600">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-[#41bfb8] text-white rounded-xl text-sm font-bold">{editingQ ? 'Update' : 'Add'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── Main Exam List ──
  return (
    <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-3xl font-bold text-slate-900 outfit">Exams</h1><p className="text-slate-500 mt-1">Create and manage exams</p></div>
        <button onClick={() => { setForm({ title: '', description: '', courseId: '', type: 'mcq', duration: 30, totalMarks: 100, passingMarks: 40, scheduledDate: '', scheduledTime: '', maxAttempts: 1, allowReview: true, shuffleQuestions: false }); setEditing(null); setShowModal(true); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white rounded-xl font-bold text-sm"><FiPlus /> New Exam</button>
      </div>

      <div className="space-y-3">
        {exams.length === 0 ? (
          <div className="bg-white rounded-2xl border p-16 text-center"><FiAward className="mx-auto text-4xl text-slate-300 mb-4" /><h3 className="font-bold text-slate-700">No exams yet</h3></div>
        ) : exams.map(exam => (
          <div key={exam._id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:border-[#41bfb8]/30 transition">
            <div className="flex items-start justify-between">
              <div className="flex-1 cursor-pointer" onClick={() => openExamDetail(exam)}>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-slate-800">{exam.title}</h3>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${exam.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {exam.isPublished ? 'Published' : 'Draft'}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-500 rounded-full">{exam.type}</span>
                </div>
                <p className="text-xs text-slate-500">{exam.courseId?.title}</p>
                <div className="flex gap-4 mt-2 text-xs text-slate-400">
                  <span><FiClock className="inline mr-1" />{exam.duration}min</span>
                  <span><FiAward className="inline mr-1" />{exam.totalMarks} marks</span>
                  <span>Pass: {exam.passingMarks}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => openExamDetail(exam)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><FiEye size={16} /></button>
                <button onClick={() => togglePublish(exam)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg">{exam.isPublished ? <FiX size={16} /> : <FiCheck size={16} />}</button>
                <button onClick={() => handleDelete(exam._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><FiTrash2 size={16} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Exam Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-bold text-slate-800">{editing ? 'Edit' : 'New'} Exam</h2>
              <button onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <form onSubmit={handleSubmitExam} className="p-6 space-y-4">
              <div><label className="block text-xs font-bold text-slate-600 mb-1">Title*</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm focus:border-[#41bfb8] outline-none" /></div>
              <div><label className="block text-xs font-bold text-slate-600 mb-1">Course*</label>
                <select value={form.courseId} onChange={e => setForm({...form, courseId: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm">
                  <option value="">Select Course</option>{courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select></div>
              <div className="grid grid-cols-3 gap-4">
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Type</label>
                  <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm">
                    <option value="mcq">MCQ</option><option value="written">Written</option><option value="mixed">Mixed</option>
                  </select></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Duration (min)</label>
                  <input type="number" value={form.duration} onChange={e => setForm({...form, duration: Number(e.target.value)})} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Max Attempts</label>
                  <input type="number" value={form.maxAttempts} onChange={e => setForm({...form, maxAttempts: Number(e.target.value)})} min={1} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Total Marks</label>
                  <input type="number" value={form.totalMarks} onChange={e => setForm({...form, totalMarks: Number(e.target.value)})} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Passing Marks</label>
                  <input type="number" value={form.passingMarks} onChange={e => setForm({...form, passingMarks: Number(e.target.value)})} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              </div>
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
