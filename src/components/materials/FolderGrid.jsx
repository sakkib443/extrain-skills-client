"use client";

import Link from "next/link";
import { FiFileText, FiPlayCircle, FiVideo } from "react-icons/fi";
import { dayText, plural, recordingsOf } from "./folders";

const Chip = ({ Icon, children }) => (
  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600"><Icon size={11} aria-hidden="true" /> {children}</span>
);

// The classes of a batch as folders. `actions(folder)` adds buttons under a folder (office and mentors).
export default function FolderGrid({ folders, base, actions }) {
  return (
    <ul className="grid gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {folders.map((c) => {
        const files = c.materials?.length || 0;
        const videos = recordingsOf(c).length;
        return (
          <li key={c._id} className="group relative flex flex-col pt-2.5">
            {/* The tab that makes the card a folder */}
            <span className="absolute left-0 top-0 h-5 w-24 rounded-t-lg border border-b-0 border-teal-200 bg-teal-50 transition group-hover:border-teal-400 group-hover:bg-teal-100" aria-hidden="true" />
            <div className="relative flex flex-1 flex-col rounded-lg rounded-tl-none border border-slate-200 bg-white shadow-sm transition group-hover:border-teal-400 group-hover:shadow-md">
              <Link href={`${base}/${c._id}`} className="flex flex-1 flex-col p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Class {c.number}</p>
                <h3 className="mt-1 line-clamp-2 text-[15px] font-bold leading-snug text-slate-800 group-hover:text-teal-800">{c.name || `Class ${c.number}`}</h3>
                {c.topic && <p className="mt-1 line-clamp-2 text-[13px] text-slate-500">{c.topic}</p>}
                <p className="mt-2 text-xs text-slate-500">{dayText(c.date)}</p>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                  {c.meetingLink && <Chip Icon={FiVideo}>Class link</Chip>}
                  {videos > 0 && <Chip Icon={FiPlayCircle}>{plural(videos, "recording")}</Chip>}
                  {files > 0 && <Chip Icon={FiFileText}>{plural(files, "file")}</Chip>}
                  {!c.meetingLink && !videos && !files && <span className="text-xs text-slate-400">No files yet</span>}
                </div>
              </Link>
              {actions && <div className="flex items-center justify-end gap-1 border-t border-slate-100 px-2 py-1.5">{actions(c)}</div>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
