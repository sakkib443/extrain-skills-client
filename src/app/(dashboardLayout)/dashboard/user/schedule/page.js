'use client';

import { FiCalendar, FiClock, FiUsers } from 'react-icons/fi';
import { dateText, mentorOf, useNow, useStudent, weekday } from '@/components/User/student';
import { Avatar, Button, Card, Empty, ErrorNote, PageTitle, Skeleton, WeekStrip } from '@/components/User/ui';

// The student's batches: on which days and at what time their classes are
export default function ClassSchedule() {
  const { loading, error, enrollments, reload } = useStudent();
  const now = useNow(60000);
  const batches = enrollments.filter((e) => e.status === 'active' && e.batchId?._id);

  return (
    <div className="w-full space-y-4">
      <PageTitle title="Class Schedule" note="All times are Bangladesh time" onRefresh={reload} loading={loading} />
      <ErrorNote>{error}</ErrorNote>
      {loading && <Skeleton className="h-64 max-w-3xl" />}

      {!loading && !error && batches.length === 0 && (
        <Card>
          <Empty
            Icon={FiCalendar}
            title={enrollments.length ? 'Your batch is being set' : 'No classes yet'}
            text={enrollments.length ? 'Once you are put in a batch, your class days and time show here.' : 'Join a course and your class schedule shows here.'}
            action={!enrollments.length && <Button href="/courses">Browse courses</Button>}
          />
        </Card>
      )}

      {!loading && batches.map((e) => {
        const { batchId: batch, courseId: course } = e;
        const mentor = mentorOf(e);
        return (
          <Card key={e._id} className="max-w-3xl p-5 sm:p-6">
            <h2 className="text-lg font-bold leading-snug text-slate-900 outfit">{course?.title}</h2>
            <p className="mt-0.5 text-sm text-slate-500">{batch.name || batch.id}</p>
            <div className="mt-5"><WeekStrip days={batch.classDays} today={weekday(now)} /></div>
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
              <Fact Icon={FiClock} label="Time">{batch.classTime || 'To be set'}</Fact>
              <Fact Icon={FiCalendar} label="From">{dateText(batch.startDate)}</Fact>
              <Fact Icon={FiCalendar} label="To">{dateText(batch.endDate)}</Fact>
            </dl>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              {mentor ? (
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar person={mentor} size="h-10 w-10" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{mentor.name}</p>
                    <p className="truncate text-xs text-slate-500">{mentor.designation || 'Mentor'}</p>
                  </div>
                </div>
              ) : <span />}
              <span className="inline-flex items-center gap-2 text-sm text-slate-500"><FiUsers size={14} aria-hidden="true" /> Batch <span className="font-mono font-semibold text-slate-700">{batch.id}</span></span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

const Fact = ({ Icon, label, children }) => (
  <div>
    <dt className="flex items-center gap-1.5 text-slate-500"><Icon size={13} aria-hidden="true" />{label}</dt>
    <dd className="mt-1 font-semibold text-slate-800">{children}</dd>
  </div>
);
