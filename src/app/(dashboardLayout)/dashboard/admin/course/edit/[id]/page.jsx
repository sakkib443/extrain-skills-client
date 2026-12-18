'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { FiLoader } from 'react-icons/fi';
import CourseForm from '@/components/Admin/course/CourseForm';
import { API } from '@/components/Admin/course/adminUi';

function EditCourse() {
  const { id } = useParams();
  const tab = useSearchParams().get('tab');
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState('');

  useEffect(() => {
    Promise.all([
      fetch(`${API}/categories`).then((r) => r.json()),
      fetch(`${API}/mentors`).then((r) => r.json()),
      fetch(`${API}/courses/${id}`).then((r) => r.json()),
    ])
      .then(([cat, mentor, course]) => {
        const found = course.data || null;
        if (!found?._id) return setFailed('This course was not found. It may have been deleted.');
        setData({ categories: cat.data || [], mentors: mentor.data || [], course: found });
      })
      .catch(() => setFailed('Could not load the course. Check that the server is running, then refresh.'));
  }, [id]);

  if (failed) return <p className="p-10 text-center text-sm font-medium text-red-600">{failed}</p>;
  if (!data) return <div className="flex min-h-[60vh] items-center justify-center gap-3 text-slate-500"><FiLoader className="animate-spin text-[#41bfb8]" size={22} /> Loading course…</div>;
  return <CourseForm mode="edit" initialTab={tab} {...data} />;
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <EditCourse />
    </Suspense>
  );
}
