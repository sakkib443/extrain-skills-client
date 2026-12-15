'use client';

import { FiBarChart2, FiClipboard, FiFileText, FiTrendingUp } from 'react-icons/fi';
import EmptySection from '@/components/User/EmptySection';

export default function Results() {
  return (
    <EmptySection
      title="Results"
      note="Your marks from exams and assignments"
      stats={[
        { label: 'Exam marks', value: '—', note: 'No exam checked yet', Icon: FiFileText, tint: 'bg-sky-50 text-sky-600' },
        { label: 'Assignment marks', value: '—', note: 'No assignment checked yet', Icon: FiClipboard, tint: 'bg-amber-50 text-amber-600' },
        { label: 'Overall', value: '—', note: 'Shows after your first result', Icon: FiTrendingUp, tint: 'bg-violet-50 text-violet-600' },
      ]}
      Icon={FiBarChart2}
      heading="No results yet"
      text="Marks from your exams and assignments come here as soon as your mentor checks them."
      points={[
        [FiFileText, 'Exam marks', 'The marks of every exam you take.'],
        [FiClipboard, 'Assignment marks', 'Marks and notes on your work.'],
        [FiTrendingUp, 'Overall result', 'How you are doing across the course.'],
      ]}
    />
  );
}
