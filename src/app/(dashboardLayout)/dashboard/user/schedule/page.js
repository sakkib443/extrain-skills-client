'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  FiCalendar, FiClock, FiVideo, FiLink, FiMapPin,
  FiLoader, FiChevronLeft, FiChevronRight, FiDownload,
  FiCheckCircle, FiUser,
} from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function StudentSchedulePage() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [view, setView] = useState('list'); // 'list' | 'calendar'
  const [attendanceSummary, setAttendanceSummary] = useState(null);

  useEffect(() => {
    loadSchedule();
    loadAttendance();
  }, []);

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const user = JSON.parse(localStorage.getItem('user') || '{}');

      // Get enrolled batches
      const enrollRes = await fetch(`${API}/enrollments/my-enrollments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const enrollData = await enrollRes.json();
      const batchIds = (enrollData.data || [])
        .filter(e => e.batchId)
        .map(e => typeof e.batchId === 'object' ? e.batchId._id : e.batchId);

      if (batchIds.length > 0) {
        const classRes = await fetch(`${API}/classes/student/schedule?batchIds=${batchIds.join(',')}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const classData = await classRes.json();
        setClasses(classData.success ? classData.data || [] : []);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const loadAttendance = async () => {
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`${API}/attendance/my/summary`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setAttendanceSummary(data.data);
    } catch (e) { console.error(e); }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayClasses = classes.filter(c => {
    const d = new Date(c.date);
    d.setHours(0, 0, 0, 0);
    return d.getTime() === today.getTime();
  });

  const upcomingClasses = classes.filter(c => new Date(c.date) > today).slice(0, 10);
  const pastClasses = classes.filter(c => new Date(c.date) < today);

  // Calendar calculations
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);

    return days;
  }, [currentMonth]);

  const getClassesForDay = (day) => {
    if (!day) return [];
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    return classes.filter(c => {
      const d = new Date(c.date);
      return d.getDate() === day && d.getMonth() === currentMonth.getMonth() && d.getFullYear() === currentMonth.getFullYear();
    });
  };

  const isJoinable = (cls) => {
    const classDate = new Date(cls.date);
    const now = new Date();
    const diffMin = (classDate.getTime() - now.getTime()) / (1000 * 60);
    return cls.status !== 'cancelled' && cls.meetingLink && diffMin <= 30 && diffMin >= -120;
  };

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
        <h1 className="text-3xl font-bold text-slate-900 outfit">My Schedule</h1>
        <p className="text-slate-500 mt-1">View your class schedule and join live sessions</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs text-slate-500">Today</p>
          <p className="text-2xl font-bold text-[#41bfb8]">{todayClasses.length}</p>
          <p className="text-xs text-slate-400">classes</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs text-slate-500">Upcoming</p>
          <p className="text-2xl font-bold text-slate-900">{upcomingClasses.length}</p>
          <p className="text-xs text-slate-400">classes</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs text-slate-500">Completed</p>
          <p className="text-2xl font-bold text-slate-900">{pastClasses.length}</p>
          <p className="text-xs text-slate-400">classes</p>
        </div>
        {attendanceSummary && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <p className="text-xs text-slate-500">Attendance</p>
            <p className={`text-2xl font-bold ${attendanceSummary.rate >= 80 ? 'text-emerald-600' : attendanceSummary.rate >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
              {attendanceSummary.rate}%
            </p>
            <p className="text-xs text-slate-400">{attendanceSummary.present}/{attendanceSummary.total} present</p>
          </div>
        )}
      </div>

      {/* View Toggle */}
      <div className="flex items-center gap-2 mb-6">
        <button onClick={() => setView('list')}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition ${view === 'list' ? 'bg-[#41bfb8] text-white' : 'bg-white border text-slate-600'}`}>
          📋 List View
        </button>
        <button onClick={() => setView('calendar')}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition ${view === 'calendar' ? 'bg-[#41bfb8] text-white' : 'bg-white border text-slate-600'}`}>
          📅 Calendar View
        </button>
      </div>

      {view === 'list' ? (
        <div className="space-y-6">
          {/* Today's Classes */}
          {todayClasses.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                🔴 Today&apos;s Classes
              </h2>
              <div className="space-y-3">
                {todayClasses.map(cls => (
                  <div key={cls._id} className="bg-white rounded-xl border-2 border-[#41bfb8]/30 shadow-sm p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-slate-800 text-lg">{cls.title}</h3>
                        <p className="text-sm text-slate-500">{cls.topic}</p>
                        <div className="flex items-center flex-wrap gap-3 mt-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1"><FiClock size={12} /> {cls.startTime} - {cls.endTime}</span>
                          {cls.mentorId && <span className="flex items-center gap-1"><FiUser size={12} /> {cls.mentorId.firstName} {cls.mentorId.lastName}</span>}
                          {cls.venue && <span className="flex items-center gap-1"><FiMapPin size={12} /> {cls.venue}</span>}
                        </div>
                      </div>
                      {cls.meetingLink && isJoinable(cls) && (
                        <a
                          href={cls.meetingLink}
                          target="_blank"
                          rel="noopener"
                          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white rounded-xl text-sm font-bold hover:shadow-lg animate-pulse"
                        >
                          <FiVideo size={16} /> Join Now
                        </a>
                      )}
                    </div>
                    {cls.materials?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {cls.materials.map((m, i) => (
                          <a key={i} href={m.fileUrl} download className="flex items-center gap-1 px-3 py-1 bg-slate-50 border rounded-lg text-xs text-slate-600 hover:border-[#41bfb8]">
                            <FiDownload size={10} /> {m.title}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming */}
          {upcomingClasses.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-3">📅 Upcoming Classes</h2>
              <div className="space-y-2">
                {upcomingClasses.map(cls => (
                  <div key={cls._id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">{cls.title}</h3>
                      <p className="text-xs text-slate-500">{cls.topic}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                        <span><FiCalendar className="inline mr-1" size={10} />{new Date(cls.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span>
                        <span><FiClock className="inline mr-1" size={10} />{cls.startTime}</span>
                        {cls.mentorId && <span>{cls.mentorId.firstName}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {cls.recordingUrl && (
                        <a href={cls.recordingUrl} target="_blank" rel="noopener" className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg">
                          🎬 Recording
                        </a>
                      )}
                      <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${cls.type === 'live' ? 'bg-blue-50 text-blue-700' : cls.type === 'offline' ? 'bg-amber-50 text-amber-700' : 'bg-slate-50 text-slate-500'}`}>
                        {cls.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Past with Recordings */}
          {pastClasses.filter(c => c.recordingUrl).length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-3">🎬 Past Recordings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pastClasses.filter(c => c.recordingUrl).map(cls => (
                  <div key={cls._id} className="bg-white rounded-xl border border-slate-200 p-4">
                    <h3 className="font-bold text-slate-800 text-sm">{cls.title}</h3>
                    <p className="text-xs text-slate-500 mb-2">{new Date(cls.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                    <a href={cls.recordingUrl} target="_blank" rel="noopener"
                      className="flex items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold hover:bg-emerald-100">
                      <FiVideo size={14} /> Watch Recording
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Calendar View */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}
              className="p-2 hover:bg-slate-100 rounded-lg"><FiChevronLeft /></button>
            <h3 className="text-lg font-bold text-slate-800">
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h3>
            <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}
              className="p-2 hover:bg-slate-100 rounded-lg"><FiChevronRight /></button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center text-xs font-bold text-slate-400 py-2">{d}</div>
            ))}
            {calendarDays.map((day, i) => {
              const dayClasses = getClassesForDay(day);
              const isToday = day && new Date().getDate() === day && new Date().getMonth() === currentMonth.getMonth();

              return (
                <div key={i} className={`min-h-[80px] p-1 border rounded-lg ${day ? 'bg-white' : 'bg-slate-50'} ${isToday ? 'border-[#41bfb8] border-2' : 'border-slate-100'}`}>
                  {day && (
                    <>
                      <span className={`text-xs font-bold ${isToday ? 'text-[#41bfb8]' : 'text-slate-600'}`}>{day}</span>
                      {dayClasses.map(c => (
                        <div key={c._id} className={`mt-0.5 px-1 py-0.5 rounded text-[9px] font-bold truncate ${c.type === 'live' ? 'bg-blue-100 text-blue-700' : c.type === 'offline' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                          {c.startTime} {c.title}
                        </div>
                      ))}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
