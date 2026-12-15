'use client';

import { FiBarChart2, FiCalendar, FiCheckCircle, FiFileText, FiPlayCircle } from 'react-icons/fi';
import EmptySection from '@/components/User/EmptySection';

export default function Exams() {
  return (
    <EmptySection
      title="Exams"
      note="Exams from your course, with their dates and marks"
      stats={[
        { label: 'Upcoming exams', value: 0, note: 'None planned yet', Icon: FiCalendar, tint: 'bg-sky-50 text-sky-600' },
        { label: 'Exams taken', value: 0, note: 'So far', Icon: FiCheckCircle, tint: 'bg-emerald-50 text-emerald-600' },
        { label: 'Average marks', value: '—', note: 'After your first exam', Icon: FiBarChart2, tint: 'bg-violet-50 text-violet-600' },
      ]}
      Icon={FiFileText}
      heading="No exams yet"
      text="Your mentor sets exams during the course. Each one shows here with its date, time and how long it runs."
      points={[
        [FiCalendar, 'Exam dates', 'See when each exam is, well before the day.'],
        [FiPlayCircle, 'Take it here', 'Start the exam right from this page.'],
        [FiBarChart2, 'Your marks', 'Marks show up as soon as they are checked.'],
      ]}
    />
  );
}
