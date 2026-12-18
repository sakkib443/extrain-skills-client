"use client";

import { useState } from "react";
import { FiChevronLeft, FiUser, FiUsers } from "react-icons/fi";
import { call } from "@/components/Admin/people/people";
import { startView } from "@/lib/viewAs";

const row = "flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-teal-700 disabled:cursor-wait disabled:opacity-60";

// For the super admin's menus: open any mentor's panel (picked from a list at the side, or below when `stacked`) or a student's
export default function SwitchPanel({ stacked = false, bn = false }) {
  const [mentors, setMentors] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    if (!mentors) call("/user/people?group=mentor").then(setMentors, (e) => setError(e.message));
  };
  const go = async (id) => {
    setBusy(true);
    setError("");
    try {
      await startView(id);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  const list = (
    <ul className={stacked ? "ml-4 border-l border-slate-200 pl-2" : "max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-200/60"}>
      {!mentors && <li className="px-3 py-2.5 text-sm text-slate-500">{error || "Loading…"}</li>}
      {mentors?.length === 0 && <li className="px-3 py-2.5 text-sm text-slate-500">No mentor yet</li>}
      {mentors?.map(({ profile, account }) => {
        const name = profile?.name || `${account.firstName} ${account.lastName || ""}`.trim();
        const image = profile?.image || account?.image;
        const ready = account?.status === "active";
        return (
          <li key={profile?._id || account._id}>
            <button type="button" disabled={busy || !ready} onClick={() => go(account._id)} className={`${row} ${ready ? "" : "!cursor-not-allowed"}`}>
              {image
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={image} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover object-top" />
                : <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-700">{name.charAt(0)}</span>}
              <span className="min-w-0"><span className="block truncate">{name}</span>{!ready && <span className="block text-xs font-normal text-slate-500">{account ? "Login is not active" : "No login yet"}</span>}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div>
      <div className="relative" onMouseEnter={() => { if (!stacked) { load(); setOpen(true); } }} onMouseLeave={() => !stacked && setOpen(false)}>
        <button type="button" aria-expanded={open} onClick={() => { load(); setOpen(stacked ? !open : true); }} className={`${row} ${open ? "bg-slate-50 text-teal-700" : ""}`}>
          <FiUsers size={15} className="shrink-0 text-teal-600" aria-hidden="true" /> <span className="flex-1">{bn ? "মেন্টর প্যানেল" : "Mentor panel"}</span>
          <FiChevronLeft size={15} className={`shrink-0 text-slate-400 transition ${stacked ? (open ? "rotate-90" : "-rotate-90") : ""}`} aria-hidden="true" />
        </button>
        {/* The padding keeps the list open while the mouse crosses the gap */}
        {open && (stacked ? list : <div className="absolute right-full top-0 w-64 pr-3">{list}</div>)}
      </div>
      <button type="button" disabled={busy} onClick={() => go()} className={row}><FiUser size={15} className="shrink-0 text-teal-600" aria-hidden="true" /> {bn ? "স্টুডেন্ট প্যানেল" : "Student panel"}</button>
      {error && mentors && <p role="alert" className="px-3 pb-2 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
