import Link from "next/link";
import { FiFolder, FiUsers } from "react-icons/fi";
import BatchCards from "@/components/materials/BatchCards";
import { plural } from "@/components/materials/folders";

const button = "inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-semibold transition";
const items = (batches) => batches.map((batch) => ({ batch, course: batch.courseId }));

// A mentor's batches with their schedule, and the way to their students and materials
export default function MentorBatches({ batches }) {
  return (
    <BatchCards
      schedule
      items={items(batches)}
      actions={({ batch: b }) => (
        <>
          <Link href={`/dashboard/mentor/students/${b._id}`} className={`${button} border border-slate-300 text-slate-700 hover:bg-slate-50`}><FiUsers size={14} aria-hidden="true" /> {plural(b.students, "student")}</Link>
          <Link href={`/dashboard/mentor/batch-materials/${b._id}`} className={`${button} bg-[#0b7f79] text-white hover:bg-[#096a65]`}><FiFolder size={14} aria-hidden="true" /> Materials</Link>
        </>
      )}
    />
  );
}

// The same batches, to choose whose students to see
export const StudentBatches = ({ batches }) => (
  <BatchCards
    items={items(batches)}
    base="/dashboard/mentor/students"
    foot={({ batch: b }) => <><FiUsers className="shrink-0 text-teal-700" aria-hidden="true" /> <b className="font-semibold text-slate-800">{plural(b.students, "student")}</b></>}
  />
);

export const NoBatch = ({ text = "The office gives you a course or a batch, then it shows here." }) => (
  <div className="rounded-xl border border-slate-200 bg-white px-4 py-14 text-center">
    <FiFolder className="mx-auto text-slate-300" size={30} aria-hidden="true" />
    <p className="mt-3 text-sm font-semibold text-slate-700">No batch here</p>
    <p className="mt-1 text-sm text-slate-500">{text}</p>
  </div>
);
