'use client';

import { useParams } from 'next/navigation';
import { FiFolder } from 'react-icons/fi';
import FolderGrid from '@/components/materials/FolderGrid';
import { inOrder } from '@/components/materials/folders';
import { useStudent } from '@/components/User/student';
import { Button, Card, Empty, ErrorNote, PageTitle, Skeleton } from '@/components/User/ui';

// One batch of the student: its class folders
export default function BatchFolders() {
  const { batchId } = useParams();
  const { loading, error, enrollments, classes, reload } = useStudent({ classes: true });
  const mine = enrollments.find((e) => e.status === 'active' && e.batchId?._id === batchId);
  const folders = inOrder(classes.filter((c) => (c.batchId?._id || c.batchId) === batchId));

  return (
    <div className="w-full space-y-5">
      <PageTitle title={mine ? mine.batchId.name || mine.batchId.id : 'Batch Materials'} note={mine?.courseId?.title} onRefresh={reload} loading={loading}>
        <Button href="/dashboard/user/materials" variant="light">All batches</Button>
      </PageTitle>
      <ErrorNote>{error}</ErrorNote>
      {loading && <Skeleton className="h-72" />}
      {!loading && !error && folders.length === 0 && (
        <Card>
          <Empty Icon={FiFolder} title={mine ? 'No class folder yet' : 'Batch not found'} text={mine ? 'After each class its files, link and recording show here.' : 'You are not in this batch.'} />
        </Card>
      )}
      {!loading && <FolderGrid folders={folders} base={`/dashboard/user/materials/${batchId}`} />}
    </div>
  );
}
