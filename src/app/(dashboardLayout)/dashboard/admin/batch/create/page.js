'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  FiArrowLeft, FiSave, FiLoader, FiCalendar, FiBook, FiUsers,
} from 'react-icons/fi';
import Link from 'next/link';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

export default function CreateBatchPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    courseId: '',
    courseName: '',
    name: '',
    startDate: '',
    endDate: '',
    maxStudents: 50,
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCourses(data.data || []);
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  const handleCourseChange = (courseId) => {
    const course = courses.find(c => c._id === courseId);
    setForm({
      ...form,
      courseId,
      courseName: course?.title || '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.courseId || !form.startDate || !form.endDate) {
      alert('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/batches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        alert('Batch created successfully!');
        router.push('/dashboard/admin/batch');
      } else {
        alert(data.message || 'Error creating batch');
      }
    } catch (err) {
      alert('Error creating batch');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/admin/batch" className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
          <FiArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Create New Batch</h1>
          <p className="text-sm text-slate-500 mt-0.5">Create a new batch for a course</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 max-w-2xl">
        <div className="space-y-5">
          {/* Course Select */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              <FiBook className="inline mr-1.5 text-teal-500" size={14} />
              Select Course *
            </label>
            <select
              value={form.courseId}
              onChange={(e) => handleCourseChange(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none bg-white"
            >
              <option value="">Choose a course...</option>
              {courses.map(course => (
                <option key={course._id} value={course._id}>
                  {course.title} {course.type ? `(${course.type})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Batch Name (optional) */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Batch Name (Optional)
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Web Development Batch 1 (auto-generated if empty)"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none"
            />
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                <FiCalendar className="inline mr-1.5 text-teal-500" size={14} />
                Start Date *
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                <FiCalendar className="inline mr-1.5 text-teal-500" size={14} />
                End Date *
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none"
              />
            </div>
          </div>

          {/* Max Students */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              <FiUsers className="inline mr-1.5 text-teal-500" size={14} />
              Max Students
            </label>
            <input
              type="number"
              value={form.maxStudents}
              onChange={(e) => setForm({ ...form, maxStudents: parseInt(e.target.value) || 50 })}
              min={1}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none"
            />
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <Link
              href="/dashboard/admin/batch"
              className="px-6 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 text-white text-sm font-bold hover:bg-teal-600 disabled:opacity-50 transition shadow-sm"
            >
              {loading ? <FiLoader className="animate-spin" size={16} /> : <FiSave size={16} />}
              {loading ? 'Creating...' : 'Create Batch'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
