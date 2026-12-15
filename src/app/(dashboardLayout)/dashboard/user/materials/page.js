'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { FiChevronRight, FiFileText, FiFolder, FiLock, FiPlayCircle } from 'react-icons/fi';
import { dateText, useNow, useStudent, weekday } from '@/components/User/student';
import { Button, Card, CardHead, Empty, ErrorNote, PageTitle, Skeleton, StatStrip } from '@/components/User/ui';

const recordingsOf = (c) => (c.recordings?.length ? c.recordings.length : c.recordingUrl ? 1 : 0);

export default function CourseMaterials() {
  const { loading, error, enrollments, classes, reload } = useStudent({ classes: true });
  const now = useNow(60000);

  const view = useMemo(() => {
    const batches = enrollments
      .filter((e) => e.status === 'active' && e.batchId?._id)
      .map((e) => ({
        e,
        list: classes.filter((c) => c.status !== 'cancelled' && (c.batchId?._id || c.batchId) === e.batchId._id).sort((a, b) => a.start - b.start),
      }));
    const all = batches.flatMap((b) => b.list);
    const files = all.reduce((s, c) => s + (c.materials?.length || 0), 0);
    const recordings = all.reduce((s, c) => s + recordingsOf(c), 0);
    const withSomething = all.filter((c) => c.materials?.length || recordingsOf(c)).length;
    return { batches, files, recordings, withSomething, total: all.length };
  }, [enrollments, classes]);

  return (
    <div className="w-full space-y-4">
      <PageTitle title="Course Materials" note="Slides, files and recordings from each class" onRefresh={reload} loading={loading} />
      <ErrorNote>{error}</ErrorNote>

      <StatStrip
        loading={loading}
        stats={[
          { label: 'Files', value: view.files, note: view.files ? 'Slides, notes and more' : 'Added after each class', Icon: FiFileText, tint: 'bg-sky-50 text-sky-600' },
          { label: 'Recordings', value: view.recordings, note: view.recordings ? 'Watch any time' : 'Come after each live class', Icon: FiPlayCircle, tint: 'bg-rose-50 text-rose-600' },
          { label: 'Classes with materials', value: view.total ? `${view.withSomething}/${view.total}` : '0', note: 'Of your batch', Icon: FiFolder, tint: 'bg-teal-50 text-teal-600' },
        ]}
      />

      {loading && <Skeleton className="h-72" />}

      {!loading && !error && view.batches.length === 0 && (
        <Card>
          <Empty
            Icon={FiFolder}
            title={enrollments.length ? 'Your batch is being set' : 'No materials yet'}
            text={enrollments.length ? 'Once you are in a batch, the files and recordings of every class show here.' : 'Join a course and its class materials show here.'}
            action={!enrollments.length && <Button href="/courses">Browse courses</Button>}
          />
        </Card>
      )}

      {!loading && view.batches.map(({ e, list }) => (
        <Card key={e._id}>
          <CardHead
            title={e.courseId?.title}
            note={e.batchId?.name || e.batchId?.id}
            action={list.length > 0 && <Link href={`/dashboard/user/materials/${e.batchId._id}`} className="rounded-md px-2 py-1 text-sm font-medium text-teal-700 transition hover:bg-teal-50">Open all →</Link>}
          />
          <ul className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
            {list.length === 0 && <li className="px-4 py-10 text-center text-sm text-slate-400">The classes of your batch will show here</li>}
            {list.map((c, i) => {
              const files = c.materials?.length || 0;
              const recs = recordingsOf(c);
              const upcoming = +c.end >= now;
              const has = files + recs > 0;
              const row = (
                <>
                  <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-xs font-bold ${has ? 'bg-teal-50 text-teal-700' : 'bg-slate-50 text-slate-400'}`}>{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-semibold ${has ? 'text-slate-800' : 'text-slate-600'}`}>{c.title.replace(/^Class \d+:\s*/, '')}</p>
                    <p className="text-xs text-slate-500">{weekday(c.start, 'short')}, {dateText(c.start)}</p>
                  </div>
                  {has ? (
                    <div className="flex flex-shrink-0 items-center gap-1.5">
                      {files > 0 && <Chip Icon={FiFileText}>{files} file{files > 1 ? 's' : ''}</Chip>}
                      {recs > 0 && <Chip Icon={FiPlayCircle}>{recs} video{recs > 1 ? 's' : ''}</Chip>}
                      <FiChevronRight size={16} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-600" aria-hidden="true" />
                    </div>
                  ) : (
                    <span className="inline-flex flex-shrink-0 items-center gap-1.5 text-xs text-slate-400">
                      {upcoming ? <><FiLock size={12} aria-hidden="true" /> After the class</> : 'Nothing added yet'}
                    </span>
                  )}
                </>
              );
              return (
                <li key={c._id}>
                  {has ? (
                    <Link href={`/dashboard/user/materials/${e.batchId._id}/${c._id}`} className="group flex items-center gap-3 px-4 py-3 transition hover:bg-slate-50/70">{row}</Link>
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-3">{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
    </div>
  );
}

const Chip = ({ Icon, children }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
    <Icon size={11} aria-hidden="true" /> {children}
  </span>
);
