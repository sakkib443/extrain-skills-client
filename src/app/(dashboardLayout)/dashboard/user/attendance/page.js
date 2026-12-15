'use client';

import { FiAward, FiCalendar, FiCheckSquare, FiTrendingUp, FiUserCheck } from 'react-icons/fi';
import EmptySection from '@/components/User/EmptySection';

export default function Attendance() {
  return (
    <EmptySection
      title="Attendance"
      note="The classes you joined, class by class"
      stats={[
        { label: 'Classes held', value: 0, note: 'Starts with your first class', Icon: FiCalendar, tint: 'bg-sky-50 text-sky-600' },
        { label: 'Present', value: 0, note: 'Classes you joined', Icon: FiUserCheck, tint: 'bg-emerald-50 text-emerald-600' },
        { label: 'Attendance', value: '—', note: 'Your rate shows here', Icon: FiTrendingUp, tint: 'bg-violet-50 text-violet-600' },
      ]}
      Icon={FiCheckSquare}
      heading="Attendance starts with your first class"
      text="Every class you join is marked here, so you always know how many classes you attended."
      points={[
        [FiCheckSquare, 'Every class', 'Present or absent, for each class of your batch.'],
        [FiTrendingUp, 'Your rate', 'How much of the course you have joined.'],
        [FiAward, 'Certificate', 'Good attendance helps you earn the certificate.'],
      ]}
    />
  );
}
