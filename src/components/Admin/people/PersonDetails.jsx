"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FiArrowLeft, FiBook, FiCalendar, FiEdit2, FiHash, FiKey, FiMail, FiPhone, FiTrash2 } from "react-icons/fi";
import { Button, useToast } from "@/components/Admin/course/adminUi";
import { ROLES, STATUSES, STATUS_LOOK, call, dayOf, mayChange, me, nameOf, taka } from "./people";
import { Dialogs } from "./PersonDialogs";
import { Face } from "./PeopleList";

const GROUP = { user: ["User", "user"], student: ["Student", "student"], mentor: ["Mentor", "mentor"], admin: ["Admin", "admins"] };
const ENROLLMENT = { active: "bg-emerald-50 text-emerald-700", completed: "bg-sky-50 text-sky-700", pending: "bg-amber-50 text-amber-700" };
const PART = { paid: "text-emerald-700", overdue: "text-rose-700" };
const box = "rounded-xl border border-slate-200 bg-white shadow-sm";

// One person: who they are, their courses and payments, and everything an admin can do with the account
export default function PersonDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [state, setState] = useState(null); // { person, error }
  const [open, setOpen] = useState(null);
  const [toast, toastNode] = useToast();
  const load = useCallback(() => call(`/user/people/${id}`).then((person) => setState({ person }), (e) => setState({ error: e.message })), [id]);
  useEffect(() => { load(); }, [load]);

  if (!state) return <div className="h-72 animate-pulse rounded-xl bg-slate-100" />;
  if (state.error) return <p className={`${box} px-4 py-16 text-center text-sm font-semibold text-slate-700`}>{state.error}</p>;
  const p = state.person;
  const [label, page] = GROUP[p.group];
  const back = `/dashboard/admin/${page}`;
  const locked = !mayChange(p);
  const paid = p.enrollments.reduce((n, e) => n + (e.payment?.status === "paid" ? e.payment.paidAmount ?? e.payment.amount : 0), 0);
  const facts = [[FiPhone, p.phoneNumber], [FiMail, p.email], [FiHash, p.id], [FiCalendar, `Joined ${dayOf(p.createdAt)}`]].filter(([, v]) => v);
  const saved = (message) => {
    const gone = open.type === "delete";
    setOpen(null);
    if (gone) return router.push(back);
    toast(message);
    load();
  };

  return (
    <div className="max-w-5xl space-y-4">
      <Link href={back} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-teal-700"><FiArrowLeft size={15} aria-hidden="true" /> {label}s</Link>

      <header className={`${box} p-5`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Face src={p.image} name={nameOf(p)} size="h-16 w-16 text-xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 outfit sm:text-2xl">{nameOf(p)}</h1>
              <span className="rounded-md bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-800">{p.group === "admin" ? ROLES[p.role] : label}</span>
              <span className={`rounded-md px-2 py-1 text-xs font-semibold ${STATUS_LOOK[p.status]}`}>{STATUSES[p.status]}</span>
            </div>
            <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-600">
              {facts.map(([Icon, v]) => <span key={v} className="inline-flex min-w-0 items-center gap-1.5 break-all"><Icon size={14} className="shrink-0 text-teal-700" aria-hidden="true" /> {v}</span>)}
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <Button variant="light" disabled={locked} onClick={() => setOpen({ type: "form", person: p })}><FiEdit2 size={14} /> Edit</Button>
          <Button variant="light" disabled={locked} onClick={() => setOpen({ type: "password", person: p })}><FiKey size={14} /> Change password</Button>
          <Button variant="light" disabled={locked || p.id === me().id} onClick={() => setOpen({ type: "delete", person: { ...p, courses: p.enrollments.filter((e) => e.status === "active") } })}><FiTrash2 size={14} className="text-rose-600" /> Delete</Button>
        </div>
      </header>

      {(p.enrollments.length > 0 || ["user", "student"].includes(p.group)) && (
        <section className={box}>
          <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-[15px] font-bold text-slate-800">Courses <span className="font-medium text-slate-400">{p.enrollments.length}</span></h2>
            <p className="text-sm text-slate-600">Paid in total <b className="font-bold text-slate-900">{taka(paid)}</b></p>
          </header>
          {p.enrollments.length === 0 && <div className="px-5 py-14 text-center text-sm text-slate-500"><FiBook className="mx-auto mb-3 text-slate-300" size={28} aria-hidden="true" />No course yet</div>}
          <ul className="divide-y divide-slate-100">
            {p.enrollments.map((e) => {
              const parts = p.installments.filter((i) => i.enrollmentId === e._id);
              const recorded = String(e.courseId?.type).toLowerCase() === "recorded";
              return (
                <li key={e._id} className="p-4 sm:px-5">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {e.courseId?.image && <img src={e.courseId.image} alt="" className="h-full w-full object-cover" />}
                    </span>
                    <div className="min-w-[200px] flex-1">
                      <p className="text-sm font-semibold text-slate-800">{e.courseId?.title || "Removed course"}</p>
                      <p className="mt-0.5 text-[13px] text-slate-500">{e.batchId?.id || (recorded ? "Recorded course" : "No batch yet")} · Joined {dayOf(e.enrolledAt)}</p>
                    </div>
                    <div className="text-sm">
                      <p className="font-semibold text-slate-800">{taka(e.payment?.amount)}</p>
                      <p className="text-xs capitalize text-slate-500">{[e.payment?.method, e.payment?.status].filter(Boolean).join(" · ")}</p>
                    </div>
                    <span className={`rounded-md px-2 py-1 text-xs font-semibold capitalize ${ENROLLMENT[e.status] || "bg-slate-100 text-slate-600"}`}>{e.status}</span>
                  </div>
                  {parts.length > 0 && (
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {parts.map((i) => (
                        <li key={i._id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[13px] text-slate-600">
                          <span><b className="text-slate-800">{taka(i.amount)}</b> · {dayOf(i.dueDate)}</span>
                          <span className={`font-semibold capitalize ${PART[i.status] || "text-amber-700"}`}>{i.status}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <Dialogs open={open} onClose={() => setOpen(null)} onSaved={saved} />
      {toastNode}
    </div>
  );
}
