'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  FiPlus, FiEdit3, FiVideo, FiLink, FiFileText, FiTrash2, FiLoader,
  FiClock, FiSave, FiX, FiExternalLink, FiUpload, FiSend, FiCheck,
  FiArrowLeft, FiFolder, FiCalendar, FiMapPin,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getHeaders = () => {
  const token = localStorage.getItem('token');
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
};

export default function BatchMaterialDetailPage({ params }) {
  const { batchId } = use(params);
  const [loading, setLoading] = useState(true);
  const [batch, setBatch] = useState(null);
  const [classes, setClasses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [saving, setSaving] = useState(false);
  const [materialModal, setMaterialModal] = useState(null);
  const [materialForm, setMaterialForm] = useState({ title: '', fileUrl: '', fileType: 'pdf' });
  const [expandedClass, setExpandedClass] = useState(null);

  const [form, setForm] = useState({
    title: '', topic: '', date: '', startTime: '20:00', endTime: '22:00',
    type: 'live', meetingLink: '', meetingPlatform: 'zoom',
    venue: '', notes: '',
  });

  useEffect(() => { fetchData(); }, [batchId]);

  const fetchData = async () => {
    try {
      const headers = getHeaders();
      const [batchRes, classRes] = await Promise.all([
        fetch(`${API}/batches/my-batches`, { headers }).then(r => r.json()),
        fetch(`${API}/classes/batch/${batchId}`, { headers }).then(r => r.json()),
      ]);
      const found = (batchRes.data || []).find(b => b._id === batchId);
      setBatch(found || null);
      setClasses(classRes.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    const nextNum = classes.length + 1;
    setForm({
      title: `Class ${String(nextNum).padStart(2, '0')}`,
      topic: '', date: '', startTime: batch?.classTime?.split(' - ')[0]?.trim() || '20:00',
      endTime: batch?.classTime?.split(' - ')[1]?.trim() || '22:00',
      type: 'live', meetingLink: '', meetingPlatform: 'zoom', venue: '', notes: '',
    });
    setEditingClass(null);
    setShowModal(true);
  };

  const openEdit = (cls) => {
    setForm({
      title: cls.title, topic: cls.topic,
      date: cls.date ? new Date(cls.date).toISOString().split('T')[0] : '',
      startTime: cls.startTime, endTime: cls.endTime,
      type: cls.type, meetingLink: cls.meetingLink || '',
      meetingPlatform: cls.meetingPlatform || 'zoom',
      venue: cls.venue || '', notes: cls.notes || '',
    });
    setEditingClass(cls);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.topic || !form.date) return;
    setSaving(true);
    try {
      const headers = getHeaders();
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const body = {
        ...form, batchId, mentorId: user._id,
        courseId: batch?.courseId?._id || batch?.courseId || '',
      };

      if (editingClass) {
        await fetch(`${API}/classes/${editingClass._id}`, { method: 'PATCH', headers, body: JSON.stringify(body) });
      } else {
        await fetch(`${API}/classes`, { method: 'POST', headers, body: JSON.stringify(body) });
      }
      setShowModal(false);
      fetchData();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this class folder?')) return;
    await fetch(`${API}/classes/${id}`, { method: 'DELETE', headers: getHeaders() });
    fetchData();
  };

  const handleAddMaterial = async () => {
    if (!materialForm.title || !materialForm.fileUrl) return;
    await fetch(`${API}/classes/${materialModal}/material`, {
      method: 'POST', headers: getHeaders(), body: JSON.stringify(materialForm),
    });
    setMaterialModal(null);
    setMaterialForm({ title: '', fileUrl: '', fileType: 'pdf' });
    fetchData();
  };

  const handleRemoveMaterial = async (classId, idx) => {
    if (!confirm('Remove this material?')) return;
    await fetch(`${API}/classes/${classId}/material/${idx}`, { method: 'DELETE', headers: getHeaders() });
    fetchData();
  };

  const handleUploadRecording = async (classId) => {
    const url = prompt('Enter recording/video URL:');
    if (!url) return;
    await fetch(`${API}/classes/${classId}/recording`, {
      method: 'PATCH', headers: getHeaders(), body: JSON.stringify({ recordingUrl: url }),
    });
    fetchData();
  };

  const handleSendToStudents = async (classId) => {
    if (!confirm('Send this class material to all enrolled students? They will receive a notification.')) return;
    try {
      const res = await fetch(`${API}/classes/${classId}/send-to-students`, {
        method: 'PATCH', headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        alert('✅ Sent to students successfully!');
        fetchData();
      } else {
        alert('❌ ' + (data.message || 'Failed'));
      }
    } catch (err) { alert('❌ Error sending'); }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><FiLoader className="animate-spin text-teal-500" size={28} /></div>;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/mentor/batch-materials"
            className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
            <FiArrowLeft size={16} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-800 outfit">{batch?.name || batch?.courseName || 'Batch'}</h1>
              <code className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded">{batch?.id}</code>
            </div>
            <p className="text-sm text-slate-500">{batch?.courseId?.title || batch?.courseName} • {classes.length} class folders</p>
          </div>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-teal-500 text-white rounded-lg text-sm font-semibold hover:bg-teal-600 transition shadow-sm shadow-teal-500/20">
          <FiPlus size={14} /> Create Class Folder
        </button>
      </div>

      {/* Batch Info Bar */}
      {batch && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center gap-6 text-sm text-slate-600">
          <span className="flex items-center gap-1.5"><FiCalendar size={13} className="text-blue-500" />
            {batch.startDate ? new Date(batch.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
            {' → '}
            {batch.endDate ? new Date(batch.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
          </span>
          {batch.classTime && <span className="flex items-center gap-1.5"><FiClock size={13} className="text-amber-500" /> {batch.classTime}</span>}
          {batch.classDays?.length > 0 && (
            <div className="flex items-center gap-1">
              {batch.classDays.map(d => <span key={d} className="text-[9px] font-bold bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded">{d.slice(0,3)}</span>)}
            </div>
          )}
          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${batch.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>
            {batch.status}
          </span>
        </div>
      )}

      {/* Class Folders */}
      {classes.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center">
          <FiFolder className="mx-auto text-slate-300 mb-4" size={40} />
          <h3 className="text-lg font-bold text-slate-700 mb-1">No Class Folders Yet</h3>
          <p className="text-sm text-slate-500 mb-4">Create your first class folder to add materials, links & recordings.</p>
          <button onClick={openCreate} className="px-4 py-2 bg-teal-500 text-white rounded-lg text-sm font-bold hover:bg-teal-600 transition">
            <FiPlus className="inline mr-1" /> Create Class Folder
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {classes.map((cls, idx) => {
            const isExpanded = expandedClass === cls._id;
            return (
              <div key={cls._id} className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-sm transition">
                {/* Folder Header */}
                <button onClick={() => setExpandedClass(isExpanded ? null : cls._id)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50/50 transition">
                  <div className="flex items-center gap-4">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm ${
                      cls.status === 'completed' ? 'bg-gradient-to-br from-emerald-500 to-teal-600' :
                      cls.status === 'scheduled' ? 'bg-gradient-to-br from-blue-500 to-indigo-600' :
                      'bg-gradient-to-br from-amber-500 to-orange-600'
                    }`}>
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-800">{cls.title}</h3>
                        {cls.sentToStudents && (
                          <span className="text-[9px] font-bold bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded border border-emerald-200 flex items-center gap-0.5">
                            <FiCheck size={9} /> Sent
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{cls.topic}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs font-medium text-slate-600">
                        {cls.date ? new Date(cls.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'}
                      </p>
                      <p className="text-[10px] text-slate-400">{cls.startTime} - {cls.endTime}</p>
                    </div>
                    <div className="flex items-center gap-1 text-slate-400">
                      {cls.meetingLink && <FiLink size={12} className="text-blue-500" />}
                      {cls.recordingUrl && <FiVideo size={12} className="text-violet-500" />}
                      {cls.materials?.length > 0 && <FiFileText size={12} className="text-teal-500" />}
                    </div>
                    <svg className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="border-t border-slate-100 px-5 py-4 space-y-4 bg-slate-50/30">
                    {/* Class Info */}
                    <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><FiCalendar size={11} className="text-blue-500" />
                        {cls.date ? new Date(cls.date).toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }) : '—'}
                      </span>
                      <span className="flex items-center gap-1"><FiClock size={11} className="text-amber-500" /> {cls.startTime} - {cls.endTime}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        cls.type === 'live' ? 'bg-red-50 text-red-600' : cls.type === 'offline' ? 'bg-slate-100 text-slate-600' : 'bg-violet-50 text-violet-600'
                      }`}>{cls.type === 'live' ? '🔴 Live' : cls.type === 'offline' ? '📍 Offline' : '📹 Recorded'}</span>
                    </div>

                    {/* Meeting Link */}
                    {cls.meetingLink && (
                      <a href={cls.meetingLink} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-100 transition border border-blue-200">
                        <FiLink size={11} /> {cls.meetingPlatform || 'Meeting'} Link <FiExternalLink size={10} />
                      </a>
                    )}

                    {/* Venue */}
                    {cls.venue && (
                      <p className="text-xs text-slate-600 flex items-center gap-1.5"><FiMapPin size={12} className="text-slate-400" /> {cls.venue}</p>
                    )}

                    {/* Recording */}
                    {cls.recordingUrl && (
                      <a href={cls.recordingUrl} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-violet-50 text-violet-700 rounded-lg text-xs font-medium hover:bg-violet-100 transition border border-violet-200">
                        <FiVideo size={11} /> Class Recording <FiExternalLink size={10} />
                      </a>
                    )}

                    {/* Notes */}
                    {cls.notes && (
                      <div className="bg-white rounded-lg border border-slate-200 p-3">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Notes / Instructions</p>
                        <p className="text-xs text-slate-600 whitespace-pre-wrap">{cls.notes}</p>
                      </div>
                    )}

                    {/* Materials */}
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">
                        Materials ({cls.materials?.length || 0})
                      </p>
                      {cls.materials?.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {cls.materials.map((m, i) => (
                            <div key={i} className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-slate-200 group hover:border-teal-300 transition">
                              <FiFileText size={12} className="text-teal-500" />
                              <a href={m.fileUrl} target="_blank" rel="noreferrer" className="text-xs text-slate-700 font-medium hover:text-teal-600">{m.title}</a>
                              <span className="text-[8px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded uppercase font-bold">{m.fileType}</span>
                              <button onClick={() => handleRemoveMaterial(cls._id, i)}
                                className="opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-600 transition"><FiTrash2 size={11} /></button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic">No materials added yet.</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200">
                      <button onClick={() => openEdit(cls)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 transition">
                        <FiEdit3 size={12} /> Edit
                      </button>
                      <button onClick={() => { setMaterialModal(cls._id); setMaterialForm({ title: '', fileUrl: '', fileType: 'pdf' }); }}
                        className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-teal-50 hover:text-teal-700 transition">
                        <FiFileText size={12} /> Add Material
                      </button>
                      <button onClick={() => handleUploadRecording(cls._id)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-violet-50 hover:text-violet-700 transition">
                        <FiUpload size={12} /> {cls.recordingUrl ? 'Update' : 'Add'} Recording
                      </button>

                      {!cls.sentToStudents ? (
                        <button onClick={() => handleSendToStudents(cls._id)}
                          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-lg text-xs font-bold hover:shadow-md transition shadow-sm">
                          <FiSend size={12} /> Send to Students
                        </button>
                      ) : (
                        <span className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-medium border border-emerald-200">
                          <FiCheck size={12} /> Sent {cls.sentAt ? `on ${new Date(cls.sentAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}` : ''}
                        </span>
                      )}

                      <button onClick={() => handleDelete(cls._id)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-rose-500 hover:bg-rose-50 transition ml-auto">
                        <FiTrash2 size={12} /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">{editingClass ? 'Edit Class Folder' : 'Create Class Folder'}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><FiX size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Class Title *</label>
                  <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Class 01" className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Date *</label>
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Topic / What will be taught *</label>
                <input type="text" value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })}
                  placeholder="e.g. HTML & CSS Basics, Flexbox, Grid..." className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Start Time</label>
                  <input type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">End Time</label>
                  <input type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Type</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400">
                    <option value="live">Live Online</option>
                    <option value="offline">Offline</option>
                    <option value="recorded">Recorded</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Meeting Link (optional)</label>
                  <input type="url" value={form.meetingLink} onChange={e => setForm({ ...form, meetingLink: e.target.value })}
                    placeholder="https://zoom.us/j/..." className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Platform</label>
                  <select value={form.meetingPlatform} onChange={e => setForm({ ...form, meetingPlatform: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400">
                    <option value="zoom">Zoom</option>
                    <option value="meet">Google Meet</option>
                    <option value="teams">MS Teams</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Venue (for offline)</label>
                <input type="text" value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })}
                  placeholder="Room 301, BdCalling HQ" className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Notes / Requirements</label>
                <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3}
                  placeholder="Prerequisites, tools needed, preparation instructions..." className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400 resize-none" />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100">
              <button onClick={() => setShowModal(false)} className="px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 bg-teal-500 text-white rounded-lg text-sm font-bold hover:bg-teal-600 disabled:opacity-50 transition">
                {saving ? <FiLoader className="animate-spin" size={14} /> : <FiSave size={14} />}
                {editingClass ? 'Update' : 'Create'} Class Folder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Material Modal */}
      {materialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">Add Material</h3>
              <button onClick={() => setMaterialModal(null)} className="p-2 hover:bg-slate-100 rounded-lg"><FiX size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Title *</label>
                <input type="text" value={materialForm.title} onChange={e => setMaterialForm({ ...materialForm, title: e.target.value })}
                  placeholder="e.g. Lecture Slides, Assignment, Code Files" className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">File URL *</label>
                <input type="url" value={materialForm.fileUrl} onChange={e => setMaterialForm({ ...materialForm, fileUrl: e.target.value })}
                  placeholder="https://drive.google.com/..." className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Type</label>
                <select value={materialForm.fileType} onChange={e => setMaterialForm({ ...materialForm, fileType: e.target.value })}
                  className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400">
                  <option value="pdf">PDF</option>
                  <option value="ppt">PPT/Slides</option>
                  <option value="doc">Document</option>
                  <option value="zip">ZIP</option>
                  <option value="link">Link</option>
                  <option value="video">Video</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100">
              <button onClick={() => setMaterialModal(null)} className="px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
              <button onClick={handleAddMaterial}
                className="flex items-center gap-2 px-5 py-2.5 bg-teal-500 text-white rounded-lg text-sm font-bold hover:bg-teal-600 transition">
                <FiPlus size={14} /> Add Material
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
