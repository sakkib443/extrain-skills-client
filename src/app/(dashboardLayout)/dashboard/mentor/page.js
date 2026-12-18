"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FiCalendar, FiChevronRight, FiFolder, FiLayers, FiUsers } from "react-icons/fi";
import { Face } from "@/components/Admin/people/PeopleList";
import { call, me, nameOf } from "@/components/Admin/people/people";
import { dayText, inOrder, plural, recordingsOf } from "@/components/materials/folders";
import MentorBatches, { NoBatch } from "@/components/Mentor/MentorBatches";
import { useTeaching } from "@/components/Mentor/mentor";
import NextClass from "@/components/User/NextClass";
import { WEEK, clock, dateText, fromNow, greeting, nextClassOf, useNow, weekday } from "@/components/User/student";
import { Card, CardHead, ErrorNote, MoreLink, PageTitle, Skeleton, StatStrip, WeekStrip } from "@/components/User/ui";

export default function MentorDashboard() {
  const { loading, error, batches, students } = useTeaching();
  const [folders, setFolders] = useState({}); // by batch id
  const now = useNow(30000);
  // The dashboard renders only in the browser (after the sign-in check), so the saved user can be read at once
  const [hello] = useState(() => ({ name: me().firstName, text: greeting(), today: dateText(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" }) }));

  // The class folders give a coming class its name and link
  useEffect(() => {
    for (const b of batches) call(`/classes/batch/${b._id}`).then((list) => setFolders((f) => ({ ...f, [b._id]: inOrder(list) })), () => {});
  }, [batches]);

  const running = useMemo(() => batches.filter((b) => b.status !== "completed"), [batches]);
  const coming = running.map((b) => ({ batch: b, next: nextClassOf({ batchId: b, courseId: b.courseId }, folders[b._id] || [], now) })).filter((c) => c.next).sort((a, b) => a.next.start - b.next.start);
  const first = coming[0];
  const latest = batches.flatMap((b) => (folders[b._id] || []).map((c) => ({ ...c, batch: b }))).sort((a, b) => new Date(b.date) - new Date(a.date));
  const people = [...new Map(students.map((e) => [e.studentId._id, e])).values()];
  const active = batches.filter((b) => b.status === "active").length;

  const stats = [
    { label: "Batches", Icon: FiLayers, tint: "bg-teal-50 text-teal-600", value: batches.length, note: `${active} active, ${running.length - active} upcoming` },
    { label: "Students", Icon: FiUsers, tint: "bg-violet-50 text-violet-600", value: people.length, note: people.length ? "In all your batches" : "None yet" },
    { label: "Next class", Icon: FiCalendar, tint: "bg-sky-50 text-sky-600", value: first ? dateText(first.next.start, { year: undefined }) : "—", note: first ? `${first.batch.classTime ? `${clock(first.next.start)} · ` : ""}${fromNow(first.next.start, now)}` : "No class is coming up" },
    { label: "Class folders", Icon: FiFolder, tint: "bg-emerald-50 text-emerald-600", value: latest.length, note: latest.length ? "Files, links and recordings" : "Add one in Batch Materials" },
  ];

  return (
    <div className="space-y-4">
      <PageTitle kicker={hello.today} title={hello.name ? `${hello.text}, ${hello.name}` : "Dashboard"} />
      <ErrorNote>{error}</ErrorNote>
      <StatStrip stats={stats} loading={loading} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {loading ? <Skeleton className="h-[290px]" /> : <NextClass cls={first?.next} manage={first && `/dashboard/mentor/batch-materials/${first.batch._id}`} />}
        </div>
        <Card className="p-4">
          <h2 className="text-base font-semibold text-slate-800 outfit">Class days</h2>
          <p className="mt-0.5 text-sm text-slate-500">The week of your running batches</p>
          <div className="mt-3"><WeekStrip days={WEEK.filter((d) => running.some((b) => b.classDays?.includes(d)))} today={weekday(now)} /></div>
          <ul className="mt-3 divide-y divide-slate-100">
            {!loading && coming.length === 0 && <li className="py-6 text-center text-sm text-slate-500">No class is coming up</li>}
            {coming.slice(0, 4).map(({ batch, next }) => (
              <li key={batch._id}>
                <Link href={`/dashboard/mentor/batch-materials/${batch._id}`} className="group flex items-center gap-3 py-3">
                  <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-teal-50 text-teal-800"><b className="text-base leading-none">{dateText(next.start, { month: undefined, year: undefined })}</b><span className="mt-0.5 text-[11px] leading-none">{dateText(next.start, { day: undefined, year: undefined })}</span></span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-800 group-hover:text-teal-700">{batch.name || batch.id}</span><span className="block truncate text-xs text-slate-500">{batch.classTime || "Time not set"}</span></span>
                  <FiChevronRight size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <section className="pt-1">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-800 outfit">My batches</h2>
          <MoreLink href="/dashboard/mentor/my-batches" />
        </div>
        {loading ? <Skeleton className="h-64" /> : running.length ? <MentorBatches batches={running.slice(0, 4)} /> : <NoBatch text={batches.length ? "All your batches are completed." : undefined} />}
      </section>

      {!loading && (latest.length > 0 || people.length > 0) && (
        <div className="grid items-start gap-4 lg:grid-cols-3">
          <Card className="overflow-hidden lg:col-span-2">
            <CardHead title="Class folders" note="The newest ones" action={<MoreLink href="/dashboard/mentor/batch-materials" />} />
            <ul className="mt-2 divide-y divide-slate-100">
              {latest.length === 0 && <li className="px-4 py-10 text-center text-sm text-slate-500">Your class folders will show here</li>}
              {latest.slice(0, 5).map((c) => (
                <li key={c._id}>
                  <Link href={`/dashboard/mentor/batch-materials/${c.batch._id}/${c._id}`} className="group flex items-center gap-3 px-4 py-3 transition hover:bg-slate-50">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700"><FiFolder size={18} aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-800 group-hover:text-teal-700">Class {c.number}{c.name && `: ${c.name}`}</span>
                      <span className="mt-0.5 block truncate text-xs text-slate-500">{c.batch.id} · {dayText(c.date)} · {plural(c.materials?.length || 0, "file")} · {plural(recordingsOf(c).length, "video")}</span>
                    </span>
                    <FiChevronRight size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="overflow-hidden">
            <CardHead title="New students" note="Who joined last" action={<MoreLink href="/dashboard/mentor/students" />} />
            <ul className="mt-2 divide-y divide-slate-100">
              {people.length === 0 && <li className="px-4 py-10 text-center text-sm text-slate-500">No student yet</li>}
              {people.slice(0, 5).map(({ _id, studentId: s, batchId: b }) => (
                <li key={_id} className="flex items-center gap-3 px-4 py-3">
                  <Face src={s.image} name={nameOf(s)} />
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-800">{nameOf(s)}</span><span className="block truncate text-xs text-slate-500">{[b?.id, s.phoneNumber].filter(Boolean).join(" · ")}</span></span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
}
