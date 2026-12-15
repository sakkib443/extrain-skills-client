'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter, useParams } from 'next/navigation';
import {
  FiPlus, FiTrash2, FiSave, FiArrowLeft, FiLoader,
  FiChevronDown, FiChevronUp, FiEdit2, FiX, FiVideo,
  FiFileText, FiLock, FiUnlock, FiEye, FiEyeOff,
  FiMove, FiCheck, FiAlertCircle, FiLayers, FiPlay,
} from 'react-icons/fi';
import Link from 'next/link';
import CoursePageFields, { coursePageSchema } from "@/components/Admin/CoursePageFields";

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

// ── Helper: get auth token ──────────────────────────────────
const getToken = () => {
  if (typeof window === 'undefined') return '';
  try {
    // Login page saves: localStorage.setItem("token", data.data.token)
    const token = localStorage.getItem('token');
    if (token) return token;
  } catch { }
  return '';
};

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`,
});

// ── Zod Schema (Course basic) ────────────────────────────────
const courseValidationSchema = z.object({
  id: z.coerce.number(),
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  category: z.string().min(1, "Category is required"),
  type: z.string().min(1, "Type is required"),
  image: z.string().min(1, "Image URL is required"),
  fee: z.string().min(1, "Fee is required"),
  ...coursePageSchema,
  rating: z.coerce.number().default(5),
  totalRating: z.coerce.number().default(0),
  totalStudentsEnroll: z.coerce.number().default(0),
  mentor: z.string().min(1, "Mentor ID is required"),
  technology: z.string().min(1, "Technology is required"),
  courseStart: z.string().min(1, "Start date is required"),
  durationMonth: z.coerce.number().min(1),
  lectures: z.coerce.number().min(1),
  totalExam: z.coerce.number().default(0),
  totalProject: z.coerce.number().default(0),
  details: z.string().min(1, "Details are required"),
  courseOverview: z.string().min(1, "Course overview is required"),
  curriculum: z.array(z.string()).optional(),
  jobPositions: z.array(z.string()).optional(),
  softwareYoullLearn: z.array(z.string().min(1, "Software name is required")).optional(),
  courseIncludes: z.array(z.object({ icon: z.string().min(1), text: z.string().min(1, "Text is required") })).optional(),
});

// ═══════════════════════════════════════════════════════════════
// 🎯 MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
const EditCourse = () => {
  const [activeTab, setActiveTab] = useState('basic'); // 'basic' | 'modules'
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [courseData, setCourseData] = useState(null);

  const router = useRouter();
  const { id } = useParams();

  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#41bfb8]/20 focus:border-[#41bfb8] outline-none text-[13px] bg-white transition-all";
  const labelClass = "block text-[11px] font-bold text-slate-500 mb-1.5 uppercase tracking-widest";

  const { register, control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(courseValidationSchema),
    defaultValues: { curriculum: [], jobPositions: [], softwareYoullLearn: [], courseIncludes: [], roadmap: [] }
  });

  const curriculums = useFieldArray({ control, name: 'curriculum' });
  const jobs = useFieldArray({ control, name: 'jobPositions' });
  const softwares = useFieldArray({ control, name: 'softwareYoullLearn' });
  const includes = useFieldArray({ control, name: 'courseIncludes' });

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        setFetching(true);
        const [catRes, mentorRes, courseRes] = await Promise.all([
          fetch(`${API}/categories`),
          fetch(`${API}/mentors`),
          fetch(`${API}/courses/${id}`),
        ]);

        const catData = await catRes.json();
        const mentorData = await mentorRes.json();
        const cData = await courseRes.json();

        setCategories(catData.data || []);
        setMentors(mentorData.data || []);

        const fetched = cData.data || cData;
        setCourseData(fetched);

        if (fetched) {
          reset({
            ...fetched,
            category: fetched.category?._id || fetched.category,
            mentor: fetched.mentor?._id || fetched.mentor,
            curriculum: fetched.curriculum || [],
            jobPositions: fetched.jobPositions || [],
            softwareYoullLearn: fetched.softwareYoullLearn || [],
            courseIncludes: fetched.courseIncludes || [],
            roadmap: fetched.roadmap || [],
          });
        }
      } catch (err) {
        console.error("Fetch Error:", err);
      } finally {
        setFetching(false);
      }
    };
    fetchData();
  }, [id, reset]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await fetch(`${API}/courses/${id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });

      if (response.ok) {
        alert('Course Updated Successfully! ✅');
        router.push('/dashboard/admin/course');
      } else {
        const result = await response.json();
        alert(`Update Failed: ${result.message}`);
      }
    } catch (error) {
      alert('Network error!');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <div className="h-screen flex items-center justify-center bg-white">
      <FiLoader className="animate-spin text-[#41bfb8]" size={35} />
      <p className="ml-3 text-sm text-slate-500 font-medium">Loading Course Data...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto pb-20">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <Link href="/dashboard/admin/course" className="text-slate-500 flex items-center gap-2 text-xs font-bold hover:text-[#41bfb8] transition-all mb-2">
              <FiArrowLeft /> Back to Courses
            </Link>
            <h1 className="text-2xl font-bold text-slate-900 outfit">
              Edit Course: <span className="text-[#41bfb8]">{courseData?.title}</span>
            </h1>
          </div>
          {activeTab === 'basic' && (
            <button
              onClick={handleSubmit(onSubmit)}
              disabled={loading}
              className="flex items-center gap-2 bg-gradient-to-r from-[#EA580C] to-[#e68a47] text-white px-8 py-2.5 rounded-xl font-bold text-sm shadow-lg hover:shadow-xl disabled:opacity-50 transition-all"
            >
              {loading ? <><FiLoader className="animate-spin" /> Saving...</> : <><FiSave /> Save Changes</>}
            </button>
          )}
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-white rounded-xl border border-slate-200 p-1.5 mb-8 shadow-sm">
          <button
            onClick={() => setActiveTab('basic')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'basic'
              ? 'bg-[#41bfb8] text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-50'
              }`}
          >
            <FiEdit2 size={16} />
            Course Info
          </button>
          <button
            onClick={() => setActiveTab('modules')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'modules'
              ? 'bg-[#41bfb8] text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-50'
              }`}
          >
            <FiLayers size={16} />
            Modules & Lessons
          </button>
        </div>

        {/* ─── TAB 1: Basic Info ──────────────────────────────── */}
        {activeTab === 'basic' && (
          <form className="space-y-6">
            {/* Errors */}
            {Object.keys(errors).length > 0 && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-medium">
                <p className="font-bold mb-1 flex items-center gap-1"><FiAlertCircle /> Validation Errors:</p>
                {Object.entries(errors).map(([name, err]) => <p key={name}>• {name}: {err.message}</p>)}
              </div>
            )}

            {/* Card 1: Identity */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-5">
              <h2 className="md:col-span-3 text-xs font-black uppercase border-b pb-2 text-[#41bfb8]">Identity & Classification</h2>
              <div className="md:col-span-2">
                <label className={labelClass}>Course Title</label>
                <input {...register('title')} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Numeric ID</label>
                <input {...register('id')} className={inputClass} readOnly />
              </div>
              <div>
                <label className={labelClass}>Slug</label>
                <input {...register('slug')} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <select {...register('category')} className={inputClass}>
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Mentor</label>
                <select {...register('mentor')} className={inputClass}>
                  <option value="">Select Mentor</option>
                  {mentors.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Delivery Type</label>
                <select {...register('type')} className={inputClass}>
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                  <option value="Recorded">Recorded</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label className={labelClass}>Image URL</label>
                <input {...register('image')} className={inputClass} />
              </div>
            </div>

            {/* Card 2: Metrics */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm grid grid-cols-2 md:grid-cols-4 gap-5">
              <h2 className="col-span-full text-xs font-black uppercase border-b pb-2 text-[#41bfb8]">Pricing & Metrics</h2>
              <div><label className={labelClass}>Regular Fee</label><input {...register('fee')} className={inputClass} /></div>
              <div><label className={labelClass}>Offer Price (optional)</label><input {...register('offerPrice')} className={inputClass} /></div>
              <div><label className={labelClass}>Duration (Months)</label><input type="number" {...register('durationMonth')} className={inputClass} /></div>
              <div><label className={labelClass}>Lectures</label><input type="number" {...register('lectures')} className={inputClass} /></div>
              <div><label className={labelClass}>Rating</label><input type="number" step="0.1" {...register('rating')} className={inputClass} /></div>
              <div><label className={labelClass}>Start Date</label><input {...register('courseStart')} className={inputClass} /></div>
              <div><label className={labelClass}>Total Exams</label><input type="number" {...register('totalExam')} className={inputClass} /></div>
              <div><label className={labelClass}>Total Projects</label><input type="number" {...register('totalProject')} className={inputClass} /></div>
            </div>

            <CoursePageFields register={register} control={control} errors={errors} inputClass={inputClass} labelClass={labelClass} />

            {/* Card 3: Dynamic Arrays */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border shadow-sm">
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                  <label className="text-xs font-black uppercase text-[#41bfb8]">Curriculum</label>
                  <button type="button" onClick={() => curriculums.append('')} className="text-xs font-bold text-[#EA580C] hover:underline">+ Add Module</button>
                </div>
                <div className="space-y-2">
                  {curriculums.fields.map((field, index) => (
                    <div key={field.id} className="flex gap-2">
                      <input {...register(`curriculum.${index}`)} className={inputClass} placeholder={`Module ${index + 1}`} />
                      <button type="button" onClick={() => curriculums.remove(index)} className="text-red-400 p-2 hover:bg-red-50 rounded-lg"><FiTrash2 /></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border shadow-sm">
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                  <label className="text-xs font-black uppercase text-[#41bfb8]">Job Positions</label>
                  <button type="button" onClick={() => jobs.append('')} className="text-xs font-bold text-[#EA580C] hover:underline">+ Add Position</button>
                </div>
                <div className="space-y-2">
                  {jobs.fields.map((f, i) => (
                    <div key={f.id} className="flex gap-2">
                      <input {...register(`jobPositions.${i}`)} className={inputClass} />
                      <button type="button" onClick={() => jobs.remove(i)} className="text-red-400 p-2 hover:bg-red-50 rounded-lg"><FiTrash2 /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border shadow-sm">
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                  <label className="text-xs font-black uppercase text-[#41bfb8]">What&apos;s Included</label>
                  <button type="button" onClick={() => includes.append({ icon: 'FiCheck', text: '' })} className="text-xs font-bold text-[#EA580C] hover:underline">+ Add Benefit</button>
                </div>
                <div className="space-y-2">
                  {includes.fields.map((field, i) => (
                    <div key={field.id} className="flex gap-2">
                      <input {...register(`courseIncludes.${i}.text`)} className={inputClass} placeholder="Benefit text" />
                      <button type="button" onClick={() => includes.remove(i)} className="text-red-400 p-2 hover:bg-red-50 rounded-lg"><FiTrash2 /></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border shadow-sm">
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                  <label className="text-xs font-black uppercase text-[#41bfb8]">Software You&apos;ll Learn</label>
                  <button type="button" onClick={() => softwares.append('')} className="text-xs font-bold text-[#EA580C] hover:underline">+ Add Software</button>
                </div>
                <div className="space-y-2">
                  {softwares.fields.map((field, i) => (
                    <div key={field.id} className="flex gap-2">
                      <input {...register(`softwareYoullLearn.${i}`)} className={inputClass} />
                      <button type="button" onClick={() => softwares.remove(i)} className="text-red-400 p-2 hover:bg-red-50 rounded-lg"><FiTrash2 /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Card 4: Narratives */}
            <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
              <h2 className="text-xs font-black uppercase border-b pb-2 text-[#41bfb8]">Detailed Descriptions</h2>
              <div><label className={labelClass}>Technology</label><input {...register('technology')} className={inputClass} /></div>
              <div><label className={labelClass}>Course Overview</label><textarea {...register('courseOverview')} rows={2} className={inputClass} /></div>
              <div><label className={labelClass}>Full Details</label><textarea {...register('details')} rows={4} className={inputClass} /></div>
            </div>
          </form>
        )}

        {/* ─── TAB 2: Modules & Lessons ──────────────────────── */}
        {activeTab === 'modules' && courseData && (
          <ModuleLessonManager courseId={courseData._id} />
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// 🧩 MODULE & LESSON MANAGER COMPONENT
// ═══════════════════════════════════════════════════════════════
const ModuleLessonManager = ({ courseId }) => {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedModule, setExpandedModule] = useState(null);
  const [moduleLessons, setModuleLessons] = useState({}); // { moduleId: [lessons] }

  // ── Modal states ──────────────────────────────────────────
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [activeModuleForLesson, setActiveModuleForLesson] = useState(null);

  // ─── Fetch Modules ────────────────────────────────────────
  const fetchModules = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API}/modules/course/${courseId}`);
      const data = await res.json();
      setModules(data.data || []);
    } catch (err) {
      console.error('Failed to fetch modules:', err);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => { fetchModules(); }, [fetchModules]);

  // ─── Fetch Lessons for a Module ───────────────────────────
  const fetchLessons = async (moduleId) => {
    try {
      const res = await fetch(`${API}/lessons/module/${moduleId}`);
      const data = await res.json();
      setModuleLessons(prev => ({ ...prev, [moduleId]: data.data || [] }));
    } catch (err) {
      console.error('Failed to fetch lessons:', err);
    }
  };

  // ─── Toggle Module Expand ────────────────────────────────
  const toggleModule = (moduleId) => {
    if (expandedModule === moduleId) {
      setExpandedModule(null);
    } else {
      setExpandedModule(moduleId);
      if (!moduleLessons[moduleId]) {
        fetchLessons(moduleId);
      }
    }
  };

  // ─── Delete Module ────────────────────────────────────────
  const handleDeleteModule = async (moduleId) => {
    if (!confirm('Are you sure you want to delete this module and all its lessons?')) return;
    try {
      await fetch(`${API}/modules/${moduleId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      fetchModules();
    } catch (err) {
      alert('Failed to delete module');
    }
  };

  // ─── Delete Lesson ────────────────────────────────────────
  const handleDeleteLesson = async (lessonId, moduleId) => {
    if (!confirm('Are you sure you want to delete this lesson?')) return;
    try {
      await fetch(`${API}/lessons/${lessonId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      fetchLessons(moduleId);
    } catch (err) {
      alert('Failed to delete lesson');
    }
  };

  // ─── Lesson Type Icon ────────────────────────────────────
  const getLessonIcon = (type) => {
    switch (type) {
      case 'video': return <FiVideo className="text-blue-500" />;
      case 'text': return <FiFileText className="text-green-500" />;
      case 'quiz': return <FiCheck className="text-purple-500" />;
      case 'assignment': return <FiEdit2 className="text-orange-500" />;
      default: return <FiPlay className="text-slate-400" />;
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <FiLoader className="animate-spin text-[#41bfb8]" size={30} />
      <p className="ml-3 text-slate-500">Loading modules...</p>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <FiLayers className="text-[#41bfb8]" />
            Course Modules ({modules.length})
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Add modules and lessons to build the course structure</p>
        </div>
        <button
          onClick={() => { setEditingModule(null); setShowModuleModal(true); }}
          className="flex items-center gap-2 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg hover:shadow-xl transition-all"
        >
          <FiPlus /> Add Module
        </button>
      </div>

      {/* Empty State */}
      {modules.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-16 text-center">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiLayers className="text-3xl text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-700 mb-2">No Modules Yet</h3>
          <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
            Start building your course by adding the first module. Each module contains lessons with video, text, or assignments.
          </p>
          <button
            onClick={() => { setEditingModule(null); setShowModuleModal(true); }}
            className="inline-flex items-center gap-2 bg-[#41bfb8] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-[#38a89d] transition"
          >
            <FiPlus /> Create First Module
          </button>
        </div>
      )}

      {/* Modules List */}
      <div className="space-y-4">
        {modules.map((mod, idx) => (
          <div key={mod._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
            {/* Module Header */}
            <div
              className="flex items-center gap-3 px-5 py-4 cursor-pointer hover:bg-slate-50 transition-colors"
              onClick={() => toggleModule(mod._id)}
            >
              {/* Order Badge */}
              <div className="w-9 h-9 bg-gradient-to-br from-[#41bfb8] to-[#38a89d] text-white rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0">
                {idx + 1}
              </div>

              {/* Title */}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-800 truncate">{mod.title}</h3>
                <div className="flex items-center gap-3 mt-0.5">
                  {mod.titleBn && <span className="text-xs text-slate-400">{mod.titleBn}</span>}
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${mod.isPublished ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {mod.isPublished ? '✓ Published' : '◌ Draft'}
                  </span>
                  {moduleLessons[mod._id] && (
                    <span className="text-[10px] text-slate-400">
                      {moduleLessons[mod._id].length} lessons
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                <button
                  onClick={() => { setEditingModule(mod); setShowModuleModal(true); }}
                  className="p-2 text-amber-500 hover:bg-amber-50 rounded-lg transition"
                  title="Edit Module"
                >
                  <FiEdit2 size={15} />
                </button>
                <button
                  onClick={() => handleDeleteModule(mod._id)}
                  className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition"
                  title="Delete Module"
                >
                  <FiTrash2 size={15} />
                </button>
                <button
                  onClick={() => {
                    setActiveModuleForLesson(mod._id);
                    setEditingLesson(null);
                    setShowLessonModal(true);
                  }}
                  className="p-2 text-[#41bfb8] hover:bg-teal-50 rounded-lg transition"
                  title="Add Lesson"
                >
                  <FiPlus size={15} />
                </button>
              </div>

              {/* Chevron */}
              {expandedModule === mod._id ? <FiChevronUp className="text-slate-400" /> : <FiChevronDown className="text-slate-400" />}
            </div>

            {/* Lessons (Expanded) */}
            {expandedModule === mod._id && (
              <div className="border-t border-slate-100 bg-slate-50/50">
                {!moduleLessons[mod._id] ? (
                  <div className="py-6 text-center text-slate-400 text-sm">
                    <FiLoader className="animate-spin mx-auto mb-2" size={20} />
                    Loading lessons...
                  </div>
                ) : moduleLessons[mod._id].length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-sm text-slate-400 mb-3">No lessons yet</p>
                    <button
                      onClick={() => {
                        setActiveModuleForLesson(mod._id);
                        setEditingLesson(null);
                        setShowLessonModal(true);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#41bfb8] hover:underline"
                    >
                      <FiPlus size={14} /> Add first lesson
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {moduleLessons[mod._id].map((lesson, lesIdx) => (
                      <div key={lesson._id} className="flex items-center gap-3 px-5 py-3 hover:bg-white/80 transition-colors group">
                        {/* Order */}
                        <span className="w-7 h-7 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-xs font-bold text-slate-500 flex-shrink-0">
                          {lesIdx + 1}
                        </span>

                        {/* Type Icon */}
                        {getLessonIcon(lesson.type)}

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-700 truncate">{lesson.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] uppercase font-bold text-slate-400">{lesson.type}</span>
                            {lesson.videoDuration && (
                              <span className="text-[10px] text-slate-400">{Math.round(lesson.videoDuration / 60)} min</span>
                            )}
                            {lesson.isFree && (
                              <span className="text-[10px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">FREE</span>
                            )}
                          </div>
                        </div>

                        {/* Status */}
                        <div className="flex items-center gap-1">
                          {lesson.isPublished ? (
                            <span className="text-green-500" title="Published"><FiEye size={14} /></span>
                          ) : (
                            <span className="text-slate-300" title="Draft"><FiEyeOff size={14} /></span>
                          )}
                          {lesson.isLocked ? (
                            <span className="text-amber-500" title="Locked"><FiLock size={14} /></span>
                          ) : (
                            <span className="text-slate-300" title="Unlocked"><FiUnlock size={14} /></span>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => {
                              setActiveModuleForLesson(mod._id);
                              setEditingLesson(lesson);
                              setShowLessonModal(true);
                            }}
                            className="p-1.5 text-amber-500 hover:bg-amber-50 rounded transition"
                          >
                            <FiEdit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDeleteLesson(lesson._id, mod._id)}
                            className="p-1.5 text-red-400 hover:bg-red-50 rounded transition"
                          >
                            <FiTrash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Lesson Button (bottom) */}
                {moduleLessons[mod._id]?.length > 0 && (
                  <div className="px-5 py-3 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setActiveModuleForLesson(mod._id);
                        setEditingLesson(null);
                        setShowLessonModal(true);
                      }}
                      className="flex items-center gap-1.5 text-xs font-bold text-[#41bfb8] hover:text-[#38a89d] transition"
                    >
                      <FiPlus size={14} /> Add Lesson
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── Module Modal ──────────────────────────────────────── */}
      {showModuleModal && (
        <ModuleModal
          courseId={courseId}
          module={editingModule}
          onClose={() => setShowModuleModal(false)}
          onSave={() => { setShowModuleModal(false); fetchModules(); }}
        />
      )}

      {/* ── Lesson Modal ──────────────────────────────────────── */}
      {showLessonModal && (
        <LessonModal
          moduleId={activeModuleForLesson}
          lesson={editingLesson}
          onClose={() => setShowLessonModal(false)}
          onSave={() => {
            setShowLessonModal(false);
            fetchLessons(activeModuleForLesson);
          }}
        />
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// 📦 MODULE MODAL
// ═══════════════════════════════════════════════════════════════
const ModuleModal = ({ courseId, module, onClose, onSave }) => {
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: module?.title || '',
    titleBn: module?.titleBn || '',
    description: module?.description || '',
    isPublished: module?.isPublished || false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return alert('Module title is required');

    setSaving(true);
    try {
      const url = module
        ? `${API}/modules/${module._id}`
        : `${API}/modules/create`;

      const res = await fetch(url, {
        method: module ? 'PATCH' : 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ ...formData, courseId }),
      });

      const data = await res.json();
      if (data.success) {
        onSave();
      } else {
        alert(data.message || 'Failed to save module');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#41bfb8]/20 focus:border-[#41bfb8] outline-none text-sm bg-white transition-all";

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-[#41bfb8] to-[#38a89d]">
          <h3 className="text-white font-bold text-lg">
            {module ? 'Edit Module' : 'Add New Module'}
          </h3>
          <button onClick={onClose} className="text-white/70 hover:text-white transition">
            <FiX size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Module Title (English) *</label>
            <input
              value={formData.title}
              onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className={inputClass}
              placeholder="e.g. Introduction to React"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Module Title (Bangla)</label>
            <input
              value={formData.titleBn}
              onChange={e => setFormData(prev => ({ ...prev, titleBn: e.target.value }))}
              className={inputClass}
              placeholder="e.g. রিয়্যাক্ট পরিচিতি"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Description</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className={inputClass}
              rows={3}
              placeholder="Brief description of this module..."
            />
          </div>
          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={formData.isPublished}
                onChange={e => setFormData(prev => ({ ...prev, isPublished: e.target.checked }))}
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:ring-2 peer-focus:ring-[#41bfb8]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-[#41bfb8] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
            </label>
            <span className="text-sm text-slate-600">Published</span>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white font-bold text-sm shadow hover:shadow-lg disabled:opacity-50 transition-all"
            >
              {saving ? 'Saving...' : module ? 'Update Module' : 'Create Module'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// 📝 LESSON MODAL
// ═══════════════════════════════════════════════════════════════
const LessonModal = ({ moduleId, lesson, onClose, onSave }) => {
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: lesson?.title || '',
    titleBn: lesson?.titleBn || '',
    description: lesson?.description || '',
    type: lesson?.type || 'video',
    videoUrl: lesson?.videoUrl || '',
    videoDuration: lesson?.videoDuration || '',
    textContent: lesson?.textContent || '',
    isFree: lesson?.isFree || false,
    isLocked: lesson?.isLocked ?? true,
    isPublished: lesson?.isPublished || false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return alert('Lesson title is required');

    setSaving(true);
    try {
      const url = lesson
        ? `${API}/lessons/${lesson._id}`
        : `${API}/lessons/create`;

      const payload = {
        ...formData,
        moduleId,
        videoDuration: formData.videoDuration ? Number(formData.videoDuration) : undefined,
      };

      const res = await fetch(url, {
        method: lesson ? 'PATCH' : 'POST',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        onSave();
      } else {
        alert(data.message || 'Failed to save lesson');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#41bfb8]/20 focus:border-[#41bfb8] outline-none text-sm bg-white transition-all";

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-[#EA580C] to-[#e68a47] flex-shrink-0">
          <h3 className="text-white font-bold text-lg">
            {lesson ? 'Edit Lesson' : 'Add New Lesson'}
          </h3>
          <button onClick={onClose} className="text-white/70 hover:text-white transition">
            <FiX size={20} />
          </button>
        </div>

        {/* Form (scrollable) */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Title */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Lesson Title (English) *</label>
              <input
                value={formData.title}
                onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className={inputClass}
                placeholder="e.g. Setup Development Environment"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Title (Bangla)</label>
              <input
                value={formData.titleBn}
                onChange={e => setFormData(prev => ({ ...prev, titleBn: e.target.value }))}
                className={inputClass}
                placeholder="e.g. ডেভেলপমেন্ট পরিবেশ সেটআপ"
              />
            </div>
          </div>

          {/* Type */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Lesson Type</label>
            <div className="grid grid-cols-4 gap-2">
              {['video', 'text', 'quiz', 'assignment'].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type }))}
                  className={`py-2 rounded-lg text-xs font-bold uppercase transition-all ${formData.type === type
                    ? 'bg-[#41bfb8] text-white shadow'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Video Fields */}
          {formData.type === 'video' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
              <div className="md:col-span-2">
                <label className="text-xs font-bold text-blue-600 uppercase mb-1 block">Video URL</label>
                <input
                  value={formData.videoUrl}
                  onChange={e => setFormData(prev => ({ ...prev, videoUrl: e.target.value }))}
                  className={inputClass}
                  placeholder="https://... or Cloudinary URL"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-blue-600 uppercase mb-1 block">Duration (seconds)</label>
                <input
                  type="number"
                  value={formData.videoDuration}
                  onChange={e => setFormData(prev => ({ ...prev, videoDuration: e.target.value }))}
                  className={inputClass}
                  placeholder="e.g. 600"
                />
              </div>
            </div>
          )}

          {/* Text Content */}
          {formData.type === 'text' && (
            <div className="p-4 bg-green-50/50 rounded-xl border border-green-100">
              <label className="text-xs font-bold text-green-600 uppercase mb-1 block">Text Content</label>
              <textarea
                value={formData.textContent}
                onChange={e => setFormData(prev => ({ ...prev, textContent: e.target.value }))}
                className={inputClass}
                rows={5}
                placeholder="Write the lesson content here..."
              />
            </div>
          )}

          {/* Description */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Description</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className={inputClass}
              rows={2}
              placeholder="Brief description..."
            />
          </div>

          {/* Settings */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isFree}
                onChange={e => setFormData(prev => ({ ...prev, isFree: e.target.checked }))}
                className="w-4 h-4 accent-[#41bfb8] rounded"
              />
              <span className="text-xs font-medium text-slate-600">Free Preview</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isLocked}
                onChange={e => setFormData(prev => ({ ...prev, isLocked: e.target.checked }))}
                className="w-4 h-4 accent-amber-500 rounded"
              />
              <span className="text-xs font-medium text-slate-600">Locked</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isPublished}
                onChange={e => setFormData(prev => ({ ...prev, isPublished: e.target.checked }))}
                className="w-4 h-4 accent-green-500 rounded"
              />
              <span className="text-xs font-medium text-slate-600">Published</span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#e68a47] text-white font-bold text-sm shadow hover:shadow-lg disabled:opacity-50 transition-all"
            >
              {saving ? 'Saving...' : lesson ? 'Update Lesson' : 'Create Lesson'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCourse;