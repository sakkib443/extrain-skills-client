"use client";

import { useState } from "react";
import MentorBatches, { NoBatch } from "@/components/Mentor/MentorBatches";
import { useTeaching } from "@/components/Mentor/mentor";
import { Segmented } from "@/components/Admin/course/adminUi";

export default function MyBatchesPage() {
  const { loading, error, batches } = useTeaching();
  const [show, setShow] = useState("all");
  const count = (status) => (status === "all" ? batches : batches.filter((b) => b.status === status));
  const shown = count(show);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 outfit">My Batches</h1>
          <p className="mt-1 text-sm text-slate-500">Every batch of your courses, with its schedule and students</p>
        </div>
        <div className="w-full sm:w-auto">
          <Segmented label="Show" value={show} onChange={setShow} options={[["all", "All"], ["active", "Active"], ["upcoming", "Upcoming"], ["completed", "Completed"]].map(([value, label]) => ({ value, label: `${label} ${count(value).length}` }))} />
        </div>
      </div>
      {loading ? <div className="h-72 animate-pulse rounded-xl bg-slate-100" />
        : error ? <p className="rounded-xl border border-slate-200 bg-white px-4 py-14 text-center text-sm font-semibold text-slate-700">{error}</p>
        : shown.length ? <MentorBatches batches={shown} /> : <NoBatch text={batches.length ? "Choose another group above." : undefined} />}
    </div>
  );
}
