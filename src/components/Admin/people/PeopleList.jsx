"use client";

import { useCallback, useEffect, useState } from "react";
import { mentorHref } from "@/lib/mentors";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiEdit2, FiExternalLink, FiEye, FiKey, FiLock, FiPlus, FiSearch, FiTrash2, FiUserPlus, FiUsers } from "react-icons/fi";
import { useToast } from "@/components/Admin/course/adminUi";
import { ROLES, STATUSES, STATUS_LOOK, call, dayOf, mayChange, me, nameOf } from "./people";
import { Dialogs } from "./PersonDialogs";

const GROUPS = {
  user: { title: "Users", note: "They have an account but have not bought a course yet", add: "Add user", role: "student", third: "Login by", empty: "No user without a course" },
  student: { title: "Students", note: "Everyone who bought a course", add: "Add student", role: "student", third: "Courses", empty: "No student yet" },
  mentor: { title: "Mentors", note: "Their profile on the website and their login", add: "Add mentor", third: "Login", empty: "No mentor yet" },
  admin: { title: "Admins", note: "Everyone who can open the admin side", add: "Add admin", role: "admin", roles: ["superAdmin", "admin", "trainingManager"], third: "Role", empty: "No admin yet" },
};
const ROLE_LOOK = { superAdmin: "bg-orange-50 text-orange-700", admin: "bg-teal-50 text-teal-800", trainingManager: "bg-sky-50 text-sky-800" };
const addClass = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0b7f79] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#096a65]";

const Pill = ({ look, children }) => <span className={`inline-flex whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold ${look}`}>{children}</span>;
export const Face = ({ src, name, size = "h-10 w-10 text-sm" }) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={`${size} shrink-0 rounded-full bg-slate-100 object-cover object-top`} />
  ) : <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-teal-50 font-bold uppercase text-teal-700`} aria-hidden="true">{name.charAt(0)}</span>;

const Act = ({ Icon, label, href, danger, ...props }) => {
  const cls = `flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition disabled:pointer-events-none disabled:opacity-35 ${danger ? "hover:bg-rose-50 hover:text-rose-600" : "hover:bg-teal-50 hover:text-teal-700"}`;
  return href ? <Link href={href} aria-label={label} title={label} className={cls}><Icon size={16} /></Link> : <button type="button" aria-label={label} title={label} className={cls} {...props}><Icon size={16} /></button>;
};

// One page for each group of people: users, students, mentors or admins
export default function PeopleList({ group }) {
  const about = GROUPS[group];
  const base = usePathname().split("/").slice(0, 3).join("/"); // /dashboard/admin or /dashboard/training-manager
  const [state, setState] = useState(null); // { list, error }
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(null);
  const [toast, toastNode] = useToast();

  const load = useCallback(() => call(`/user/people?group=${group}`).then((list) => setState({ list }), (e) => setState({ list: [], error: e.message })), [group]);
  useEffect(() => { load(); }, [load]);

  // Every row in one shape; only mentors have a profile beside the account
  const rows = (state?.list || []).map((x) => (group === "mentor" ? x : { account: x })).map(({ account, profile }) => ({
    key: profile?._id || account._id, account, profile,
    name: profile?.name || nameOf(account), image: profile?.image || account?.image, code: profile?.id || account.id,
    phone: account?.phoneNumber || profile?.phone, email: account?.email || profile?.email,
  }));
  const q = search.trim().toLowerCase();
  const digits = q.replace(/\D/g, "");
  const found = (r) =>
    !q || [r.name, r.email, r.code, r.profile?.designation, ...(r.account?.courses || []).flatMap((c) => [c.title, c.batch])].some((v) => v?.toLowerCase().includes(q)) ||
    (digits.length > 2 && r.phone?.replace(/\D/g, "").includes(digits));
  const shown = rows.filter((r) => (!status || (r.account?.status || "none") === status) && found(r));

  const third = ({ account, profile }) => {
    if (group === "admin") return <Pill look={ROLE_LOOK[account.role]}>{ROLES[account.role]}</Pill>;
    if (group === "user") return <span className="text-sm text-slate-600">{account.authProvider === "google" ? "Google" : "Phone or email"}</span>;
    if (group === "mentor")
      return account
        ? <span className="text-sm text-slate-600">{account.role === "mentor" ? "Mentor login" : `${ROLES[account.role]} login`}{!profile && <span className="block text-xs text-amber-700">No profile on the website</span>}</span>
        : <span className="text-sm text-slate-500">No login yet</span>;
    const [first, ...more] = account.courses;
    return (
      <span className="block min-w-0 text-sm text-slate-700" title={account.courses.map((c) => c.title).join("\n")}>
        <span className="line-clamp-1">{first.title}</span>
        <span className="text-xs text-slate-500">{[first.batch, more.length && `${more.length} more course${more.length > 1 ? "s" : ""}`].filter(Boolean).join(" · ")}</span>
      </span>
    );
  };

  const actions = ({ account, profile }) => {
    const admin = me().role !== "trainingManager";
    const locked = account && !mayChange(account);
    const self = account && account.id === me().id;
    return (
      <>
        {profile && <Act Icon={FiExternalLink} label="See on the website" href={mentorHref(profile)} />}
        {profile && <Act Icon={FiEdit2} label="Edit the profile" href={`${base}/mentor/edit/${profile._id}`} />}
        {group !== "mentor" && <Act Icon={FiEye} label="See details" href={`${base}/user/${account._id}`} />}
        {admin && account && <Act Icon={profile ? FiLock : FiEdit2} label={profile ? "Edit the login" : "Edit"} disabled={locked} onClick={() => setOpen({ type: "form", person: account })} />}
        {admin && account && <Act Icon={FiKey} label="Change password" disabled={locked} onClick={() => setOpen({ type: "password", person: account })} />}
        {admin && !account && <Act Icon={FiUserPlus} label="Give a login" onClick={() => setOpen({ type: "form", mentor: profile })} />}
        {(admin || profile) && <Act Icon={FiTrash2} danger label="Delete" disabled={!profile && (locked || self)} onClick={() => setOpen({ type: "delete", person: account, mentor: profile })} />}
      </>
    );
  };
  const badge = ({ account }) => (account ? <Pill look={STATUS_LOOK[account.status]}>{STATUSES[account.status]}</Pill> : <span className="text-slate-400">—</span>);
  const person = (r) => (
    <div className="flex min-w-0 items-center gap-3">
      <Face src={r.image} name={r.name} />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-800">{r.name}{r.account?.id === me().id && <span className="ml-1.5 text-xs font-medium text-teal-700">(you)</span>}</p>
        <p className="truncate text-xs text-slate-500">{r.profile?.designation || r.code}</p>
      </div>
    </div>
  );
  const contact = (r) => (
    <div className="min-w-0 text-sm text-slate-700">
      <p className="truncate">{r.phone || r.email || "—"}</p>
      {r.phone && r.email && <p className="truncate text-xs text-slate-500" title={r.email}>{r.email}</p>}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 outfit">{about.title} {state && !state.error && <span className="ml-1 align-middle text-base font-semibold text-slate-400">{rows.length}</span>}</h1>
          <p className="mt-1 text-sm text-slate-500">{about.note}</p>
        </div>
        {group === "mentor"
          ? <Link href={`${base}/mentor/create`} className={addClass}><FiPlus size={16} aria-hidden="true" /> {about.add}</Link>
          : <button type="button" onClick={() => setOpen({ type: "form" })} className={addClass}><FiPlus size={16} aria-hidden="true" /> {about.add}</button>}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-3 sm:flex-row sm:items-center sm:p-4">
          <label className="relative flex-1 sm:max-w-sm">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} aria-hidden="true" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search name, phone${group === "student" ? ", course or batch" : " or email"}`} aria-label={`Search ${about.title.toLowerCase()}`} className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20" />
          </label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#41bfb8]">
            <option value="">All statuses</option>
            {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            {group === "mentor" && <option value="none">No login yet</option>}
          </select>
        </div>

        {!state ? (
          <div className="space-y-3 p-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />)}</div>
        ) : shown.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <FiUsers className="mx-auto text-slate-300" size={30} aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-700">{state.error || (q || status ? "Nobody matches" : about.empty)}</p>
          </div>
        ) : (
          <>
            <table className="hidden w-full table-fixed lg:table">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-500">
                  <th className="w-[25%] px-5 py-3">Name</th><th className="w-[21%] px-3 py-3">Contact</th><th className="px-3 py-3">{about.third}</th><th className="w-[95px] px-3 py-3">Status</th>
                  {group !== "mentor" && <th className="w-[120px] px-3 py-3">Joined</th>}
                  <th className={`${group === "mentor" ? "w-[225px]" : "w-[185px]"} px-5 py-3 text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((r) => (
                  <tr key={r.key} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3">{person(r)}</td><td className="px-3 py-3">{contact(r)}</td><td className="px-3 py-3">{third(r)}</td><td className="px-3 py-3">{badge(r)}</td>
                    {group !== "mentor" && <td className="whitespace-nowrap px-3 py-3 text-sm text-slate-600">{dayOf(r.account.createdAt)}</td>}
                    <td className="px-4 py-3"><div className="flex justify-end">{actions(r)}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="divide-y divide-slate-100 lg:hidden">
              {shown.map((r) => (
                <li key={r.key} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">{person(r)}{r.account && badge(r)}</div>
                  <div className="grid grid-cols-2 gap-3">{contact(r)}<div className="min-w-0">{third(r)}</div></div>
                  <div className="-mb-1 -ml-2 flex">{actions(r)}</div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      {group === "student" && <p className="text-[13px] text-slate-500">Someone you add here shows under Users until they get a course in Enrollments.</p>}
      <Dialogs open={open} role={about.role} roles={open?.person ? undefined : about.roles} onClose={() => setOpen(null)} onSaved={(message) => { setOpen(null); toast(message); load(); }} />
      {toastNode}
    </div>
  );
}
