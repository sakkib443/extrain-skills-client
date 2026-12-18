import Link from "next/link";
import { FiCalendar, FiChevronRight, FiClock, FiFolder } from "react-icons/fi";
import { Avatar, StatusBadge, shortDate } from "@/app/(dashboardLayout)/dashboard/admin/batch/batchShared";
import { plural } from "./folders";

const lit = "transition hover:border-teal-400 hover:shadow-md";

// Batches as small cards with their mentor: [{ batch, course, folders, files, recordings }]. Used by the office, the mentors and
// the students. The card opens `base`/<batch>; with `actions(item)` it shows those buttons instead. `foot(item)` replaces the
// line about the class folders, `schedule` adds the class days and time.
export default function BatchCards({ items, base, foot, actions, schedule = false }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16.5rem),1fr))] gap-4">
      {items.map((item) => {
        const { batch: b, course } = item;
        const mentor = b.mentorId?.name ? b.mentorId : course?.mentor?.name ? course.mentor : null;
        const look = "group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm";
        const inside = (
          <>
            <div className="relative aspect-[2.1/1] shrink-0 overflow-hidden bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {course?.image && <img src={course.image} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />}
            </div>
            <div className="flex flex-1 flex-col p-3.5">
              <div className="flex items-center justify-between gap-2"><span className="truncate font-mono text-[13px] font-semibold text-teal-700">{b.id}</span><StatusBadge status={b.status} /></div>
              <h2 className={`mt-1.5 line-clamp-2 text-[15px] font-bold leading-snug text-slate-800 ${actions ? "" : "group-hover:text-teal-800"}`}>{b.name || b.courseName}</h2>
              <p className="mt-0.5 truncate text-[13px] text-slate-500">{course?.title || b.courseName}</p>
              {schedule && (
                <div className="mt-2.5 space-y-1 text-[13px] text-slate-600">
                  <p className="flex items-center gap-2"><FiCalendar size={13} className="shrink-0 text-teal-700" aria-hidden="true" /> <span className="truncate">{b.classDays?.length ? b.classDays.map((d) => d.slice(0, 3)).join(", ") : "Days not set"}</span></p>
                  <p className="flex items-center gap-2"><FiClock size={13} className="shrink-0 text-teal-700" aria-hidden="true" /> <span className="truncate">{b.classTime || "Time not set"}</span></p>
                  <p className="pl-[21px] text-xs text-slate-500">{shortDate(b.startDate)} to {shortDate(b.endDate)}</p>
                </div>
              )}
              <div className="mt-auto pt-3">
                <div className="flex items-center gap-2.5 border-t border-slate-100 pt-3">
                  {mentor ? (
                    <>
                      <Avatar src={mentor.image} name={mentor.name} size="h-8 w-8 object-top" />
                      <div className="min-w-0"><p className="truncate text-[13px] font-semibold leading-tight text-slate-800">{mentor.name}</p><p className="truncate text-xs text-slate-500">{mentor.designation || "Mentor"}</p></div>
                    </>
                  ) : <p className="py-1.5 text-[13px] text-slate-500">No mentor yet</p>}
                </div>
                {actions ? <div className="mt-3 flex gap-2">{actions(item)}</div> : (
                  <div className="mt-3 flex items-center justify-between gap-2 text-[13px] text-slate-600">
                    <span className="inline-flex min-w-0 items-center gap-2">
                      {foot ? foot(item) : <><FiFolder className="shrink-0 text-teal-700" aria-hidden="true" /> <span className="truncate"><b className="font-semibold text-slate-800">{plural(item.folders, "class")}</b> · {plural(item.files, "file")} · {plural(item.recordings, "video")}</span></>}
                    </span>
                    <FiChevronRight className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700" aria-hidden="true" />
                  </div>
                )}
              </div>
            </div>
          </>
        );
        return <li key={b._id}>{actions ? <div className={look}>{inside}</div> : <Link href={`${base}/${b._id}`} className={`${look} ${lit}`}>{inside}</Link>}</li>;
      })}
    </ul>
  );
}
