'use client';

import { FiFolder } from 'react-icons/fi';
import BatchCards from '@/components/materials/BatchCards';
import { stateOf } from '@/components/Mentor/mentor';
import { recordingsOf } from '@/components/materials/folders';
import { useStudent } from '@/components/User/student';
import { Button, Card, Empty, ErrorNote, PageTitle, Skeleton } from '@/components/User/ui';

// The student's batches as cards; each opens to its class folders
export default function BatchMaterials() {
  const { loading, error, enrollments, classes, reload } = useStudent({ classes: true });
  const items = enrollments.filter((e) => e.status === 'active' && e.batchId?._id).map((e) => {
    const mine = classes.filter((c) => (c.batchId?._id || c.batchId) === e.batchId._id);
    return {
      batch: { ...e.batchId, status: stateOf(e.batchId) }, course: e.courseId, folders: mine.length,
      files: mine.reduce((n, c) => n + (c.materials?.length || 0), 0),
      recordings: mine.reduce((n, c) => n + recordingsOf(c).length, 0),
    };
  });

  return (
    <div className="w-full space-y-4">
      <PageTitle title="Batch Materials" note="The files, links and recordings of every class" onRefresh={reload} loading={loading} />
      <ErrorNote>{error}</ErrorNote>
      {loading && <Skeleton className="h-72" />}
      {!loading && !error && items.length === 0 && (
        <Card>
          <Empty
            Icon={FiFolder}
            title={enrollments.length ? 'Your batch is being set' : 'No materials yet'}
            text={enrollments.length ? 'Once you are in a batch, the folder of every class shows here.' : 'Join a course and its class materials show here.'}
            action={!enrollments.length && <Button href="/courses">Browse courses</Button>}
          />
        </Card>
      )}
      {!loading && <BatchCards items={items} base="/dashboard/user/materials" />}
    </div>
  );
}
