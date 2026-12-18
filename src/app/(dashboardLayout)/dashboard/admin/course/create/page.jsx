'use client';

import { useEffect, useState } from 'react';
import { FiLoader } from 'react-icons/fi';
import CourseForm from '@/components/Admin/course/CourseForm';
import { API } from '@/components/Admin/course/adminUi';

export default function CreateCourse() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/categories`).then((r) => r.json()),
      fetch(`${API}/mentors`).then((r) => r.json()),
      fetch(`${API}/courses?status=all&limit=1000`).then((r) => r.json()),
    ])
      .then(([cat, mentor, courses]) => {
        const numbers = (courses.data || []).map((c) => Number(c.id) || 0);
        setData({ categories: cat.data || [], mentors: mentor.data || [], nextId: Math.max(5000, ...numbers) + 1 });
      })
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p className="p-10 text-center text-sm font-medium text-red-600">Could not load the form. Check that the server is running, then refresh.</p>;
  if (!data) return <div className="flex min-h-[60vh] items-center justify-center gap-3 text-slate-500"><FiLoader className="animate-spin text-[#41bfb8]" size={22} /> Loading…</div>;
  return <CourseForm mode="create" {...data} />;
}
