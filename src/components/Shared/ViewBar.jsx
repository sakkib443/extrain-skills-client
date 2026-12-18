"use client";

import { useEffect, useState } from "react";
import { FiArrowLeft, FiEye } from "react-icons/fi";
import { endView } from "@/lib/viewAs";

// Shown on every page while a super admin looks at someone's panel
export default function ViewBar() {
  const [name, setName] = useState("");
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (user?.viewedBy) setName(`${user.firstName || ""} ${user.lastName || ""}`.trim() || "this person");
    } catch { /* nobody is signed in */ }
  }, []);
  if (!name) return null;
  return (
    <div role="status" className="fixed bottom-4 left-1/2 z-[80] flex w-max max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-3 rounded-xl bg-slate-900 py-2 pl-4 pr-2 text-sm text-white shadow-xl">
      <FiEye size={16} className="shrink-0 text-teal-300" aria-hidden="true" />
      <p className="min-w-0 truncate">Viewing as <b className="font-semibold">{name}</b></p>
      <button type="button" onClick={() => { window.location.href = endView() ? "/dashboard/admin" : "/login"; }} className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[13px] font-semibold text-slate-900 transition hover:bg-teal-50"><FiArrowLeft size={14} aria-hidden="true" /> Back to admin</button>
    </div>
  );
}
