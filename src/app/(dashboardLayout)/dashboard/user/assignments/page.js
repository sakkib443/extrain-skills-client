'use client';

import { FiCheckCircle, FiClipboard, FiClock, FiMessageSquare, FiUploadCloud } from 'react-icons/fi';
import EmptySection from '@/components/User/EmptySection';

export default function Assignments() {
  return (
    <EmptySection
      title="Assignments"
      note="Work from your classes, and what you handed in"
      stats={[
        { label: 'To do', value: 0, note: 'Nothing given yet', Icon: FiClock, tint: 'bg-amber-50 text-amber-600' },
        { label: 'Handed in', value: 0, note: 'So far', Icon: FiUploadCloud, tint: 'bg-sky-50 text-sky-600' },
        { label: 'Checked', value: 0, note: 'With marks and notes', Icon: FiCheckCircle, tint: 'bg-emerald-50 text-emerald-600' },
      ]}
      Icon={FiClipboard}
      heading="No assignments yet"
      text="When your mentor gives an assignment, it shows here with its due date. You hand it in from here too."
      points={[
        [FiClipboard, 'Work from class', 'Each task with what to do and by when.'],
        [FiUploadCloud, 'Hand it in here', 'Send your file or link in one step.'],
        [FiMessageSquare, 'Feedback', 'Marks and notes from your mentor.'],
      ]}
    />
  );
}
