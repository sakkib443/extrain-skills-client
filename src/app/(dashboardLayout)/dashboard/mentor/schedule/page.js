'use client';

import React, { useState, useEffect } from 'react';
import { fileLink } from '@/components/materials/folders';
import {
  FiCalendar, FiPlus, FiEdit3, FiVideo, FiLink, FiFileText, FiTrash2,
  FiLoader, FiClock, FiUsers, FiSave, FiX, FiChevronDown, FiExternalLink,
  FiUpload, FiBook, FiMapPin,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getHeaders = () => {
  const token = localStorage.getItem('token');
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
};

export default function MentorSchedulePage() {
  const [loading, setLoading] = useState(true);
  const [batches, setBatches] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [saving, setSaving] = useState(false);
  const [materialModal, setMaterialModal] = useState(null); // classId
  const [materialForm, setMaterialForm] = useState({ title: '', fileUrl: '', fileType: 'pdf' });

  // Form state
  const [form, setForm] = useState({
    title: '', topic: '', date: '', startTime: '', endTime: '',
    type: 'live', meetingLink: '', meetingPlatform: 'zoom',
    venue: '', notes: '', batchId: '', courseId: '',
  });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const headers = getHeaders();
      const [batchRes, classRes] = await Promise.all([
        fetch(`${API}/batches/my-batches`, { headers }).then(r => r.json()),
        fetch(`${API}/classes/mentor/my-classes`, { headers }).then(r => r.json()),
      ]);
      setBatches(batchRes.data || []);
      setClasses(classRes.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const filteredClasses = selectedBatch === 'all'
    ? classes
    : classes.filter(c => {
        const bId = typeof c.batchId === 'object' ? c.batchId?._id : c.batchId;
        return bId === selectedBatch;
      });

  const openCreate = (batchId = '') => {
    const batch = batches.find(b => b._id === batchId);
    setForm({
      title: '', topic: '', date: '', startTime: '20:00', endTime: '22:00',
      type: 'live', meetingLink: '', meetingPlatform: 'zoom',
      venue: '', notes: '',
      batchId: batchId || batches[0]?._id || '',
      courseId: batch?.courseId?._id || batches[0]?.courseId?._id || '',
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
      batchId: typeof cls.batchId === 'object' ? cls.batchId._id : cls.batchId,
      courseId: typeof cls.courseId === 'object' ? cls.courseId._id : cls.courseId,
    });
    setEditingClass(cls);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.topic || !form.date || !form.batchId) return;
    setSaving(true);
    try {
      const headers = getHeaders();
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const body = { ...form, mentorId: user._id };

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

  const handleAddMaterial = async () => {
    if (!materialForm.title || !materialForm.fileUrl) return;
    try {
      await fetch(`${API}/classes/${materialModal}/material`, {
        method: 'POST', headers: getHeaders(),
        body: JSON.stringify(materialForm),
      });
      setMaterialModal(null);
      setMaterialForm({ title: '', fileUrl: '', fileType: 'pdf' });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleRemoveMaterial = async (classId, idx) => {
    if (!confirm('Remove this material?')) return;
    try {
      await fetch(`${API}/classes/${classId}/material/${idx}`, {
        method: 'DELETE', headers: getHeaders(),
      });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleUploadRecording = async (classId) => {
    const url = prompt('Enter recording/video URL:');
    if (!url) return;
    const title = prompt('Title for this recording:', 'Recording') || 'Recording';
    try {
      // POST appends to recordings[] (multi-recording supported)
      await fetch(`${API}/classes/${classId}/recording`, {
        method: 'POST', headers: getHeaders(),
        body: JSON.stringify({ title, url }),
      });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleUpdateStatus = async (classId, status) => {
    try {
      await fetch(`${API}/classes/${classId}`, {
        method: 'PATCH', headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const statusColors = {
    scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
    ongoing: 'bg-amber-50 text-amber-700 border-amber-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><FiLoader className="animate-spin text-teal-500" size={28} /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 outfit">Class Schedule & Materials</h1>
          <p className="text-slate-500 text-sm">Manage classes, materials, meeting links & recordings for your batches</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white outline-none focus:border-teal-400">
            <option value="all">All Batches ({classes.length})</option>
            {batches.map(b => (
              <option key={b._id} value={b._id}>{b.id} — {b.courseName}</option>
            ))}
          </select>
          <button onClick={() => openCreate(selectedBatch !== 'all' ? selectedBatch : '')}
            className="flex items-center gap-2 px-4 py-2.5 bg-teal-500 text-white rounded-lg text-sm font-semibold hover:bg-teal-600 transition shadow-sm">
            <FiPlus size={14} /> New Class
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Classes', value: filteredClasses.length, color: 'teal' },
          { label: 'Scheduled', value: filteredClasses.filter(c => c.status === 'scheduled').length, color: 'blue' },
          { label: 'Completed', value: filteredClasses.filter(c => c.status === 'completed').length, color: 'emerald' },
          { label: 'With Recording', value: filteredClasses.filter(c => (c.recordings?.length > 0) || c.recordingUrl).length, color: 'amber' },
        ].map(s => (
          <div key={s.label} className={`bg-white rounded-xl border border-${s.color}-200 p-4`}>
            <p className="text-2xl font-bold text-slate-800">{s.value}</p>
            <p className="text-xs text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Classes List */}
      {filteredClasses.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center">
          <FiCalendar className="mx-auto text-slate-300 mb-4" size={40} />
          <h3 className="text-lg font-bold text-slate-700 mb-1">No Classes Yet</h3>
          <p className="text-sm text-slate-500 mb-4">Create your first class to get started.</p>
          <button onClick={() => openCreate()} className="px-4 py-2 bg-teal-500 text-white rounded-lg text-sm font-semibold hover:bg-teal-600 transition">
            <FiPlus className="inline mr-1" size={14} /> Create Class
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredClasses.map(cls => {
            const batch = typeof cls.batchId === 'object' ? cls.batchId : null;
            return (
              <div key={cls._id} className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
                {/* Class Header */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${statusColors[cls.status]}`}>
                      {cls.status}
                    </span>
                    <span className="text-xs text-slate-400">{batch?.id || '—'} • {batch?.courseName || ''}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <select value={cls.status} onChange={e => handleUpdateStatus(cls._id, e.target.value)}
                      className="text-[10px] border border-slate-200 rounded px-1.5 py-1 bg-white outline-none">
                      <option value="scheduled">Scheduled</option>
                      <option value="ongoing">Ongoing</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button onClick={() => openEdit(cls)} className="p-1.5 hover:bg-slate-100 rounded text-slate-400 hover:text-teal-600 transition">
                      <FiEdit3 size={13} />
                    </button>
                  </div>
                </div>

                {/* Class Body */}
                <div className="p-5">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    {/* Left */}
                    <div className="flex-1 space-y-2">
                      <h3 className="text-base font-bold text-slate-800">{cls.title}</h3>
                      <p className="text-sm text-slate-500">{cls.topic}</p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2">
                        <span className="flex items-center gap-1">
                          <FiCalendar size={12} className="text-blue-500" />
                          {cls.date ? new Date(cls.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                        </span>
                        <span className="flex items-center gap-1">
                          <FiClock size={12} className="text-amber-500" />
                          {cls.startTime} - {cls.endTime}
                        </span>
                        <span className="flex items-center gap-1">
                          {cls.type === 'live' ? <FiVideo size={12} className="text-red-500" /> : <FiMapPin size={12} className="text-slate-400" />}
                          {cls.type === 'live' ? 'Live Online' : cls.type === 'offline' ? 'Offline' : 'Recorded'}
                        </span>
                      </div>

                      {/* Meeting Link */}
                      {cls.meetingLink && (
                        <a href={cls.meetingLink} target="_blank" rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-100 transition mt-2">
                          <FiLink size={11} /> {cls.meetingPlatform || 'Meeting'} Link <FiExternalLink size={10} />
                        </a>
                      )}

                      {/* Recordings (multi) */}
                      {(() => {
                        const recs = (cls.recordings?.length > 0)
                          ? cls.recordings
                          : (cls.recordingUrl ? [{ title: 'Recording', url: cls.recordingUrl }] : []);
                        if (recs.length === 0) return null;
                        return (
                          <div className="flex flex-wrap gap-1.5 mt-1 ml-2">
                            {recs.map((r, i) => (
                              <a key={i} href={r.url} target="_blank" rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-violet-50 text-violet-700 rounded-lg text-xs font-medium hover:bg-violet-100 transition">
                                <FiVideo size={11} /> {r.title || `Recording ${i + 1}`} <FiExternalLink size={10} />
                              </a>
                            ))}
                          </div>
                        );
                      })()}

                      {cls.notes && (
                        <p className="text-xs text-slate-400 bg-slate-50 rounded-lg p-3 mt-2 italic">📝 {cls.notes}</p>
                      )}
                    </div>

                    {/* Right Actions */}
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <button onClick={() => handleUploadRecording(cls._id)}
                        className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-violet-50 hover:text-violet-700 hover:border-violet-200 transition">
                        <FiUpload size={12} /> Add Recording
                      </button>
                      <button onClick={() => { setMaterialModal(cls._id); setMaterialForm({ title: '', fileUrl: '', fileType: 'pdf' }); }}
                        className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200 transition">
                        <FiFileText size={12} /> Add Material
                      </button>
                    </div>
                  </div>

                  {/* Materials */}
                  {cls.materials && cls.materials.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Materials ({cls.materials.length})</p>
                      <div className="flex flex-wrap gap-2">
                        {cls.materials.map((m, i) => (
                          <div key={i} className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-100 group">
                            <FiFileText size={12} className="text-teal-500" />
                            <a href={fileLink(m.fileUrl)} target="_blank" rel="noreferrer" className="text-xs text-slate-700 font-medium hover:text-teal-600">
                              {m.title}
                            </a>
                            <span className="text-[9px] bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded uppercase font-bold">{m.fileType}</span>
                            <button onClick={() => handleRemoveMaterial(cls._id, i)}
                              className="opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-600 transition">
                              <FiTrash2 size={11} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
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
              <h3 className="text-lg font-bold text-slate-800">{editingClass ? 'Edit Class' : 'Create New Class'}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><FiX size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              {/* Batch */}
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Batch *</label>
                <select value={form.batchId} onChange={e => {
                  const b = batches.find(x => x._id === e.target.value);
                  setForm({ ...form, batchId: e.target.value, courseId: b?.courseId?._id || '' });
                }} className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400">
                  <option value="">Select Batch</option>
                  {batches.map(b => <option key={b._id} value={b._id}>{b.id} — {b.courseName}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Title *</label>
                  <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Class 01 - Introduction" className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Topic *</label>
                  <input type="text" value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })}
                    placeholder="e.g. HTML & CSS Basics" className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Date *</label>
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
                </div>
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
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Class Type</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400">
                    <option value="live">Live Online</option>
                    <option value="offline">Offline</option>
                    <option value="recorded">Pre-Recorded</option>
                  </select>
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
                <label className="text-xs font-bold text-slate-500 uppercase">Meeting/Zoom Link (optional)</label>
                <input type="url" value={form.meetingLink} onChange={e => setForm({ ...form, meetingLink: e.target.value })}
                  placeholder="https://zoom.us/j/..." className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Venue (for offline)</label>
                <input type="text" value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })}
                  placeholder="Room 301, Extrain HQ" className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Notes</label>
                <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3}
                  placeholder="Requirements, preparation, instructions..." className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400 resize-none" />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100">
              <button onClick={() => setShowModal(false)} className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition">Cancel</button>
              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 bg-teal-500 text-white rounded-lg text-sm font-bold hover:bg-teal-600 disabled:opacity-50 transition">
                {saving ? <FiLoader className="animate-spin" size={14} /> : <FiSave size={14} />}
                {editingClass ? 'Update Class' : 'Create Class'}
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
                  placeholder="e.g. Lecture Slides" className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">File URL *</label>
                <input type="url" value={materialForm.fileUrl} onChange={e => setMaterialForm({ ...materialForm, fileUrl: e.target.value })}
                  placeholder="https://drive.google.com/..." className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">File Type</label>
                <select value={materialForm.fileType} onChange={e => setMaterialForm({ ...materialForm, fileType: e.target.value })}
                  className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm outline-none focus:border-teal-400">
                  <option value="pdf">PDF</option>
                  <option value="ppt">PPT/Slides</option>
                  <option value="doc">Document</option>
                  <option value="zip">ZIP Archive</option>
                  <option value="link">External Link</option>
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
