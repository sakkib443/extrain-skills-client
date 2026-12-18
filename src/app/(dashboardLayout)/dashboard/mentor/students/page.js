"use client";

import { NoBatch, StudentBatches } from "@/components/Mentor/MentorBatches";
import { useTeaching } from "@/components/Mentor/mentor";
import { ErrorNote, PageTitle, Skeleton } from "@/components/User/ui";

// First the batches; each opens to its students
export default function MentorStudentsPage() {
  const { loading, error, batches } = useTeaching();
  return (
    <div className="space-y-5">
      <PageTitle title="My Students" note="Open a batch to see who is in it" />
      <ErrorNote>{error}</ErrorNote>
      {loading ? <Skeleton className="h-72" /> : !error && (batches.length ? <StudentBatches batches={batches} /> : <NoBatch />)}
    </div>
  );
}
