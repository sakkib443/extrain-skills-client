"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FiArrowLeft, FiCalendar, FiClock, FiFolder, FiMail, FiPhone, FiSearch, FiUsers } from "react-icons/fi";
import { StatusBadge } from "@/app/(dashboardLayout)/dashboard/admin/batch/batchShared";
import { Face } from "@/components/Admin/people/PeopleList";
import { dayOf, nameOf } from "@/components/Admin/people/people";
import { plural } from "@/components/materials/folders";
import { batchIdOf, useTeaching } from "@/components/Mentor/mentor";
import { Button, Empty, ErrorNote, Skeleton } from "@/components/User/ui";

export default function BatchStudentsPage() {
  const { batchId } = useParams();
  const { loading, error, batches, students } = useTeaching();
  const [search, setSearch] = useState("");
  const batch = batches.find((b) => b._id === batchId);
  const mine = students.filter((e) => batchIdOf(e) === batchId);

  const q = search.trim().toLowerCase();
  const digits = q.replace(/\D/g, "");
  const shown = mine.filter(({ studentId: s }) => !q || nameOf(s).toLowerCase().includes(q) || s.email?.toLowerCase().includes(q) || (digits.length > 2 && s.phoneNumber?.replace(/\D/g, "").includes(digits)));

  return (
    <div className="space-y-4">
      <Link href="/dashboard/mentor/students" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-teal-700"><FiArrowLeft size={15} aria-hidden="true" /> All batches</Link>
      <ErrorNote>{error || (!loading && !batch && "Batch not found")}</ErrorNote>
      {loading && <Skeleton className="h-72" />}
      {batch && (
        <>
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="min-w-0">
              <p className="flex items-center gap-2"><span className="font-mono text-[13px] font-semibold text-teal-700">{batch.id}</span><StatusBadge status={batch.status} /></p>
              <h1 className="mt-1.5 text-xl font-bold leading-snug text-slate-900 outfit sm:text-2xl">{batch.name || batch.courseName}</h1>
              <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5"><FiUsers size={14} className="text-teal-700" aria-hidden="true" /> {plural(mine.length, "student")}</span>
                {batch.classDays?.length > 0 && <span className="inline-flex items-center gap-1.5"><FiCalendar size={14} className="text-teal-700" aria-hidden="true" /> {batch.classDays.map((d) => d.slice(0, 3)).join(", ")}</span>}
                {batch.classTime && <span className="inline-flex items-center gap-1.5"><FiClock size={14} className="text-teal-700" aria-hidden="true" /> {batch.classTime}</span>}
              </p>
            </div>
            <Button variant="light" href={`/dashboard/mentor/batch-materials/${batchId}`}><FiFolder size={15} aria-hidden="true" /> Materials</Button>
          </header>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-3 sm:p-4">
              <label className="relative block sm:w-80">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} aria-hidden="true" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone or email" aria-label="Search students" className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20" />
              </label>
            </div>
            {shown.length === 0 ? <Empty Icon={FiUsers} title={q ? "No student matches" : "No student in this batch yet"} /> : (
              <ul className="divide-y divide-slate-100">
                {shown.map(({ _id, studentId: s, createdAt }, i) => (
                  <li key={_id} className="flex flex-col gap-2.5 px-4 py-3.5 text-sm transition hover:bg-slate-50/70 md:flex-row md:items-center md:gap-5 sm:px-5">
                    <div className="flex min-w-0 items-center gap-3 md:w-[32%]">
                      <span className="w-5 shrink-0 text-right text-[13px] tabular-nums text-slate-400">{i + 1}</span>
                      <Face src={s.image} name={nameOf(s)} />
                      <div className="min-w-0"><p className="truncate font-semibold text-slate-800">{nameOf(s)}</p><p className="text-xs text-slate-500">Joined {dayOf(createdAt)}</p></div>
                    </div>
                    <div className="flex min-w-0 flex-1 flex-wrap gap-x-8 gap-y-1.5 pl-8 text-slate-600 md:pl-0">
                      {s.phoneNumber && <a href={`tel:${s.phoneNumber}`} className="inline-flex items-center gap-2 hover:text-teal-700 md:w-36"><FiPhone size={14} className="shrink-0 text-teal-700" aria-hidden="true" /> {s.phoneNumber}</a>}
                      {s.email && <a href={`mailto:${s.email}`} className="inline-flex min-w-0 items-center gap-2 hover:text-teal-700"><FiMail size={14} className="shrink-0 text-teal-700" aria-hidden="true" /> <span className="truncate">{s.email}</span></a>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
