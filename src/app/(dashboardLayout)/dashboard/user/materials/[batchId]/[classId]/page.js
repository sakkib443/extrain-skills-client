'use client';

import { useParams } from 'next/navigation';
import { FiFolder } from 'react-icons/fi';
import FolderView from '@/components/materials/FolderView';
import { inOrder } from '@/components/materials/folders';
import { useStudent } from '@/components/User/student';
import { Button, Card, Empty, ErrorNote, Skeleton } from '@/components/User/ui';

// One class folder of the student's batch
export default function ClassFolder() {
  const { batchId, classId } = useParams();
  const { loading, error, enrollments, classes } = useStudent({ classes: true });
  const folders = inOrder(classes.filter((c) => (c.batchId?._id || c.batchId) === batchId));
  const folder = folders.find((c) => c._id === classId);
  const batch = enrollments.find((e) => e.batchId?._id === batchId)?.batchId;
  const base = `/dashboard/user/materials/${batchId}`;

  if (loading) return <Skeleton className="h-96" />;
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!folder) return <Card><Empty Icon={FiFolder} title="Class folder not found" text="It may have been removed." action={<Button href={base} variant="light">See the other classes</Button>} /></Card>;
  return <FolderView key={classId} folder={folder} folders={folders} base={base} batch={batch?.id} time={batch?.classTime} />;
}
