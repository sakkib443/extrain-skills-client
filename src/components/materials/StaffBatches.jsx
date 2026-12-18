"use client";

import { useEffect, useState } from "react";
import { FiFolder, FiSearch } from "react-icons/fi";
import BatchCards from "./BatchCards";
import { call, loadBatches, useBase } from "./staff";

// Batch Materials, first page: every batch as a card
export default function StaffBatches() {
  const [base, role] = useBase();
  const [state, setState] = useState(null); // { items, error }
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([loadBatches(role), call("/classes/folder-counts")])
      .then(([batches, counts]) => setState({
        items: batches.map((batch) => ({ folders: 0, files: 0, recordings: 0, ...counts.data.find((c) => c._id === batch._id), batch, course: batch.courseId })),
      }))
      .catch((e) => setState({ items: [], error: e.message }));
  }, [role]);

  const q = search.trim().toLowerCase();
  const shown = (state?.items || []).filter(({ batch: b }) => !q || [b.id, b.name, b.courseName, b.courseId?.title].some((v) => v?.toLowerCase().includes(q)));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 outfit">Batch Materials</h1>
          <p className="mt-1 text-sm text-slate-500">Open a batch to add its class folders.</p>
        </div>
        <label className="relative w-full sm:w-72">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} aria-hidden="true" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search batches" aria-label="Search batches" className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20" />
        </label>
      </div>

      {!state ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-64 animate-pulse rounded-xl bg-slate-100" />)}</div>
      ) : shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-16 text-center">
          <FiFolder className="mx-auto text-slate-300" size={32} aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-slate-700">{state.error || (q ? "No batch matches your search" : "No batch yet")}</p>
          {!state.error && !q && <p className="mt-1 text-sm text-slate-500">{role === "mentor" ? "Your batches show here once the office gives you one." : "Create a batch first, then add its class folders here."}</p>}
        </div>
      ) : <BatchCards items={shown} base={base} />}
    </div>
  );
}
