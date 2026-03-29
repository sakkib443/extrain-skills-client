'use client';

import React, { useState, useEffect } from 'react';
import {
  FiCalendar, FiClock, FiVideo, FiUpload, FiUsers,
  FiLoader, FiCheckCircle, FiLink, FiFile, FiPlus,
  FiDownload, FiCheck, FiX, FiAlertCircle,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => localStorage.getItem('token') || '';

export default function MentorClassesPage() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [activeClassId, setActiveClassId] = useState(null);
  const [showAttendance, setShowAttendance] = useState(false);
  const [attendance, setAttendance] = useState([]);
  const [showRecordingModal, setShowRecordingModal] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState('');
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [material, setMaterial] = useState({ title: '', fileUrl: '', fileType: 'pdf' });

  useEffect(() => { loadClasses(); }, []);

  const loadClasses = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/classes/mentor/my-classes`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      setClasses(data.success ? data.data || [] : []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleUploadRecording = async () => {
    if (!recordingUrl || !activeClassId) return;
    try {
      const res = await fetch(`${API}/classes/${activeClassId}/recording`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ recordingUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setShowRecordingModal(false);
        setRecordingUrl('');
        loadClasses();
        alert('✅ Recording uploaded!');
      }
    } catch { alert('Error'); }
  };

  const handleAddMaterial = async () => {
    if (!material.title || !material.fileUrl || !activeClassId) return;
    try {
      const res = await fetch(`${API}/classes/${activeClassId}/material`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(material),
      });
      const data = await res.json();
      if (data.success) {
        setShowMaterialModal(false);
        setMaterial({ title: '', fileUrl: '', fileType: 'pdf' });
        loadClasses();
        alert('✅ Material added!');
      }
    } catch { alert('Error'); }
  };

  const loadAttendance = async (classId) => {
    setActiveClassId(classId);
    try {
      const res = await fetch(`${API}/attendance/class/${classId}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      setAttendance(data.success ? data.data || [] : []);
      setShowAttendance(true);
    } catch (e) { console.error(e); }
  };

  const handleMarkAttendance = async (studentId, status, classId, batchId) => {
    try {
      await fetch(`${API}/attendance/mark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ classId, batchId, studentId, status }),
      });
      loadAttendance(classId);
    } catch { alert('Error'); }
  };

  const now = new Date();
  const upcoming = classes.filter(c => new Date(c.date) >= now || c.status === 'scheduled');
  const past = classes.filter(c => new Date(c.date) < now || c.status === 'completed');
  const displayed = activeTab === 'upcoming' ? upcoming : past;

  if (loading) {
    return (
      <div className="p-6 min-h-screen bg-slate-50 flex items-center justify-center">
        <FiLoader className="animate-spin text-[#41bfb8]" size={30} />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 min-h-screen bg-slate-50">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 outfit">My Classes</h1>
        <p className="text-slate-500 mt-1">Manage your classes, recordings, and materials</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-[#41bfb8]">{classes.length}</p>
          <p className="text-xs text-slate-500">Total Classes</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-blue-600">{upcoming.length}</p>
          <p className="text-xs text-slate-500">Upcoming</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm text-center">
          <p className="text-3xl font-bold text-slate-600">{past.filter(c => c.recordingUrl).length}/{past.length}</p>
          <p className="text-xs text-slate-500">Recordings Uploaded</p>
        </div>
      </div>

      {/* Tab */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit mb-6">
        {['upcoming', 'past'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-md text-sm font-bold ${activeTab === tab ? 'bg-white shadow text-[#41bfb8]' : 'text-slate-500'}`}>
            {tab === 'upcoming' ? '📅 Upcoming' : '📁 Past'}
          </button>
        ))}
      </div>

      {/* Classes */}
      <div className="space-y-3">
        {displayed.length === 0 ? (
          <div className="bg-white rounded-2xl border p-16 text-center">
            <FiCalendar className="mx-auto text-4xl text-slate-300 mb-4" />
            <h3 className="text-lg font-bold text-slate-700">No classes</h3>
          </div>
        ) : (
          displayed.map(cls => (
            <div key={cls._id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800">{cls.title}</h3>
                  <p className="text-sm text-slate-500">{cls.topic}</p>
                  <div className="flex items-center flex-wrap gap-3 mt-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><FiCalendar size={12} />
                      {new Date(cls.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1"><FiClock size={12} /> {cls.startTime} - {cls.endTime}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${cls.type === 'live' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>{cls.type}</span>
                    {cls.batchId && <span className="flex items-center gap-1"><FiUsers size={12} /> {cls.batchId.id || cls.batchId.courseName}</span>}
                    {cls.recordingUrl && <span className="text-emerald-600 font-bold">✓ Recording</span>}
                    {cls.materials?.length > 0 && <span className="text-blue-600 font-bold">{cls.materials.length} Materials</span>}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-1.5">
                  {!cls.recordingUrl && (
                    <button
                      onClick={() => { setActiveClassId(cls._id); setShowRecordingModal(true); }}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold hover:bg-emerald-100"
                    >
                      <FiUpload size={12} /> Upload Recording
                    </button>
                  )}
                  <button
                    onClick={() => { setActiveClassId(cls._id); setShowMaterialModal(true); }}
                    className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold hover:bg-blue-100"
                  >
                    <FiFile size={12} /> Add Material
                  </button>
                  <button
                    onClick={() => loadAttendance(cls._id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-bold hover:bg-amber-100"
                  >
                    <FiUsers size={12} /> Attendance
                  </button>
                </div>
              </div>

              {/* Materials */}
              {cls.materials?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {cls.materials.map((m, i) => (
                    <a key={i} href={m.fileUrl} download className="flex items-center gap-1 px-3 py-1 bg-slate-50 border rounded-lg text-xs text-slate-600 hover:border-[#41bfb8]">
                      <FiDownload size={10} /> {m.title} ({m.fileType})
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Recording Upload Modal */}
      {showRecordingModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Upload Recording</h2>
            <input
              value={recordingUrl}
              onChange={e => setRecordingUrl(e.target.value)}
              placeholder="Paste recording URL (YouTube, Drive, Cloudinary)"
              className="w-full px-3 py-2.5 border rounded-lg text-sm outline-none focus:border-[#41bfb8] mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => setShowRecordingModal(false)} className="flex-1 py-2 border rounded-xl text-sm font-bold text-slate-600">Cancel</button>
              <button onClick={handleUploadRecording} className="flex-1 py-2 bg-[#41bfb8] text-white rounded-xl text-sm font-bold">Upload</button>
            </div>
          </div>
        </div>
      )}

      {/* Material Modal */}
      {showMaterialModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Add Material</h2>
            <div className="space-y-3">
              <input value={material.title} onChange={e => setMaterial({...material, title: e.target.value})}
                placeholder="Material title" className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-[#41bfb8]" />
              <input value={material.fileUrl} onChange={e => setMaterial({...material, fileUrl: e.target.value})}
                placeholder="File URL" className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-[#41bfb8]" />
              <select value={material.fileType} onChange={e => setMaterial({...material, fileType: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg text-sm outline-none">
                <option value="pdf">PDF</option>
                <option value="ppt">PPT</option>
                <option value="doc">DOC</option>
                <option value="zip">ZIP</option>
                <option value="video">Video</option>
              </select>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowMaterialModal(false)} className="flex-1 py-2 border rounded-xl text-sm font-bold text-slate-600">Cancel</button>
              <button onClick={handleAddMaterial} className="flex-1 py-2 bg-[#41bfb8] text-white rounded-xl text-sm font-bold">Add</button>
            </div>
          </div>
        </div>
      )}

      {/* Attendance Modal */}
      {showAttendance && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white">
              <h2 className="text-lg font-bold text-slate-800">Attendance</h2>
              <button onClick={() => setShowAttendance(false)} className="text-slate-400 hover:text-slate-600"><FiX size={20} /></button>
            </div>
            <div className="p-6">
              {attendance.length === 0 ? (
                <p className="text-center text-slate-500 py-8">No attendance records yet. Mark attendance below.</p>
              ) : (
                <div className="space-y-2">
                  {attendance.map(a => (
                    <div key={a._id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{a.studentId?.firstName} {a.studentId?.lastName}</p>
                        <p className="text-xs text-slate-400">{a.studentId?.email}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        {['present', 'late', 'absent'].map(s => (
                          <button key={s}
                            onClick={() => {
                              const cls = classes.find(c => c._id === activeClassId);
                              handleMarkAttendance(a.studentId?._id, s, activeClassId, cls?.batchId?._id || cls?.batchId);
                            }}
                            className={`px-2 py-1 text-[10px] font-bold rounded-md border ${a.status === s
                              ? s === 'present' ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
                                : s === 'late' ? 'bg-amber-100 text-amber-700 border-amber-300'
                                  : 'bg-red-100 text-red-700 border-red-300'
                              : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {s === 'present' ? '✓' : s === 'late' ? '⏰' : '✗'} {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
