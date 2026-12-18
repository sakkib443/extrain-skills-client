"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle, FiChevronDown, FiCreditCard, FiEdit3, FiPhone, FiRefreshCw, FiRepeat, FiSearch, FiShoppingCart, FiTrash2, FiUserCheck, FiUsers, FiX,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { request } from "@/components/Admin/orders/orderUtils";

// People who started an order and did not finish it: typed the form, or opened the SSLCommerz page and
// cancelled, failed or left. Every go at it is kept, so the admin sees how many times a person came close.

const DONE = new Set(["paid", "ordered"]);
const STAGES = {
  form: { label: "Started the checkout", tint: "bg-slate-100 text-slate-600" },
  paying: { label: "On the payment page", tint: "bg-sky-50 text-sky-700" },
  left: { label: "Left the payment page", tint: "bg-amber-50 text-amber-700" },
  cancelled: { label: "Cancelled the payment", tint: "bg-orange-50 text-orange-700" },
  failed: { label: "Payment failed", tint: "bg-rose-50 text-rose-700" },
  paid: { label: "Paid online", tint: "bg-emerald-50 text-emerald-700" },
  ordered: { label: "Ordered (Send Money)", tint: "bg-emerald-50 text-emerald-700" },
};
// A payment page opened a few minutes ago may still be paid
const stageOf = (a) => a.outcome || (a.kind === "payment" ? (Date.now() - a.t < 20 * 60000 ? "paying" : "left") : "form");
const TABS = [
  { key: "open", label: "Incomplete" },
  { key: "won", label: "Ordered later" },
  { key: "all", label: "All" },
];

const touch = (a) => Math.max(+new Date(a.at), a.seenAt ? +new Date(a.seenAt) : 0, a.endedAt ? +new Date(a.endedAt) : 0);
const taka = (n) => `৳${Number(n || 0).toLocaleString("en-US")}`;
const dateTime = (t) => new Date(t).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
const ago = (t) => {
  const min = Math.round((Date.now() - t) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d < 31 ? `${d} day${d > 1 ? "s" : ""} ago` : new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
const initials = (name) => (name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "?";
const waNumber = (phone) => (/^01\d{9}$/.test(phone || "") ? `88${phone}` : "");

// Entries made before every try was kept have no history: one go, finished if the order was placed
const triesOf = (lead) =>
  lead.attempts?.length
    ? lead.attempts
    : [{ kind: "form", at: lead.createdAt, seenAt: lead.updatedAt, outcome: lead.status === "completed" ? "ordered" : undefined, courseTitle: lead.courseTitle }];

// One row per person: the same phone (or email) from any device is the same person
const groupPeople = (leads) => {
  const people = new Map();
  for (const lead of leads) {
    const id = lead.phone || lead.email?.toLowerCase() || lead._id;
    const p = people.get(id) || { id, ids: [], tries: [], name: "", phone: "", email: "", location: "", latest: 0 };
    p.ids.push(lead._id);
    for (const a of triesOf(lead)) p.tries.push({ ...a, courseTitle: a.courseTitle || lead.courseTitle, t: touch(a) });
    const t = +new Date(lead.updatedAt || lead.createdAt);
    if (t >= p.latest) {
      p.latest = t;
      Object.assign(p, {
        name: lead.name || p.name,
        phone: lead.phone || p.phone,
        email: lead.email || p.email,
        location: lead.location || p.location,
      });
    }
    people.set(id, p);
  }

  return [...people.values()]
    .map((p) => {
      const tries = p.tries.sort((a, b) => b.t - a.t);
      const unfinished = tries.filter((a) => !DONE.has(a.outcome));
      const lastOrder = tries.find((a) => DONE.has(a.outcome));
      const lastTry = unfinished[0];
      return {
        ...p,
        tries,
        count: unfinished.length,
        lastTry,
        lastOrder,
        // Still to follow up: a try after their last order (or no order at all)
        open: Boolean(lastTry && (!lastOrder || lastTry.t > lastOrder.t)),
        last: tries[0]?.t || p.latest,
        course: lastTry?.courseTitle || tries[0]?.courseTitle || "",
      };
    })
    .filter((p) => p.count > 0)
    .sort((a, b) => b.last - a.last);
};

const IncompleteOrdersPage = () => {
  const [leads, setLeads] = useState([]);
  const [tab, setTab] = useState("open");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await request("/orders/leads");
      setLeads(data || []);
    } catch (e) {
      setError(e.message || "Could not load the list");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const people = useMemo(() => groupPeople(leads), [leads]);
  const counts = useMemo(
    () => ({ open: people.filter((p) => p.open).length, won: people.filter((p) => !p.open).length, all: people.length }),
    [people]
  );

  const term = search.trim().toLowerCase();
  const shown = people.filter(
    (p) =>
      (tab === "all" || (tab === "open" ? p.open : !p.open)) &&
      (!term || [p.name, p.phone, p.email, p.location, ...p.tries.map((a) => a.courseTitle)].some((v) => v?.toLowerCase().includes(term)))
  );

  const open = people.filter((p) => p.open);
  const stats = [
    { label: "To follow up", value: open.length, note: "people who have not ordered", Icon: FiUsers, tint: "bg-amber-50 text-amber-600" },
    { label: "Unfinished tries", value: open.reduce((s, p) => s + p.count, 0), note: "form fills and payment pages", Icon: FiRepeat, tint: "bg-slate-100 text-slate-600" },
    { label: "Reached payment", value: open.filter((p) => p.lastTry?.kind === "payment").length, note: "opened SSLCommerz, did not pay", Icon: FiCreditCard, tint: "bg-rose-50 text-rose-600" },
    { label: "Ordered later", value: counts.won, note: "came back and ordered", Icon: FiUserCheck, tint: "bg-emerald-50 text-emerald-600" },
  ];

  const remove = async (person) => {
    const many = person.ids.length > 1 ? ` (${person.ids.length} entries)` : "";
    if (!confirm(`Delete ${person.name || person.phone || "this person"}'s history${many}? This cannot be undone.`)) return;
    try {
      for (const id of person.ids) await request(`/orders/leads/${id}`, "DELETE");
      setLeads((list) => list.filter((l) => !person.ids.includes(l._id)));
    } catch (e) {
      alert(e.message || "Could not delete");
      load();
    }
  };

  const th = "px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500";

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 outfit">Incomplete Orders</h1>
          <p className="mt-0.5 text-sm text-slate-500">People who filled the order form or opened the payment page but did not finish. Every try is counted.</p>
        </div>
        <button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60">
          <FiRefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</p>}

      <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm lg:grid-cols-4">
        {stats.map(({ label, value, note, Icon, tint }, i) => (
          <div key={label} className={`px-4 py-3.5 ${i % 2 ? "border-l border-slate-100" : ""} ${i > 1 ? "border-t border-slate-100 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
            <div className="flex items-center gap-2.5">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tint}`}><Icon size={15} aria-hidden="true" /></span>
              <p className="text-[13px] font-medium text-slate-500">{label}</p>
            </div>
            <p className="mt-2.5 text-[26px] font-bold leading-none tabular-nums text-slate-900 outfit">
              {loading ? <span className="inline-block h-7 w-14 animate-pulse rounded-md bg-slate-100" /> : value}
            </p>
            <p className="mt-2 text-xs text-slate-400">{note}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 pt-2">
          <div className="-mb-px flex gap-1 overflow-x-auto" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition ${tab === t.key ? "border-teal-600 text-teal-700" : "border-transparent text-slate-500 hover:text-slate-700"}`}
              >
                {t.label}
                <span className={`rounded-full px-1.5 py-px text-[11px] tabular-nums ${tab === t.key ? "bg-teal-50 text-teal-700" : "bg-slate-100 text-slate-500"}`}>{loading ? "–" : counts[t.key]}</span>
              </button>
            ))}
          </div>
          <div className="relative pb-2">
            <FiSearch size={14} className="pointer-events-none absolute left-3 top-[calc(50%-4px)] -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, email, course"
              aria-label="Search"
              className="w-64 rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/10"
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search" className="absolute right-2 top-[calc(50%-4px)] -translate-y-1/2 text-slate-400 hover:text-slate-600"><FiX size={14} /></button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50/60">
              <tr>
                <th className={th}>Person</th>
                <th className={th}>Phone</th>
                <th className={th}>Course</th>
                <th className={th}>Last step</th>
                <th className={`${th} text-center`}>Tries</th>
                <th className={th}>Last seen</th>
                <th className={`${th} text-right`}>Follow up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading &&
                Array.from({ length: 5 }, (_, i) => (
                  <tr key={i}><td colSpan={7} className="px-4 py-3"><div className="h-10 animate-pulse rounded-lg bg-slate-50" /></td></tr>
                ))}

              {!loading && !shown.length && (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center">
                    <FiShoppingCart size={28} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-sm font-medium text-slate-600">Nobody here</p>
                    <p className="text-xs text-slate-400">{search ? "Try another search." : "Someone who fills the order form but does not finish shows up here."}</p>
                  </td>
                </tr>
              )}

              {!loading &&
                shown.map((p) => {
                  const stage = STAGES[stageOf(p.lastTry)];
                  const expanded = openId === p.id;
                  const wa = waNumber(p.phone);
                  const waText = `আসসালামু আলাইকুম${p.name ? ` ${p.name}` : ""}, আপনি Extrain Skills-এ "${p.course}" কোর্সের অর্ডার শুরু করেছিলেন। কোনো সমস্যা হলে জানাবেন, আমরা সাহায্য করব।`;
                  return (
                    <Fragment key={p.id}>
                      <tr onClick={() => setOpenId(expanded ? "" : p.id)} className={`cursor-pointer transition ${expanded ? "bg-slate-50/80" : "hover:bg-slate-50/70"}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-50 to-orange-100 text-sm font-semibold text-orange-700">{initials(p.name)}</span>
                            <div className="min-w-0">
                              <p className="max-w-[190px] truncate text-sm font-semibold text-slate-800">{p.name || "No name"}</p>
                              <p className="max-w-[190px] truncate text-xs text-slate-500">{p.email || p.location || "—"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[13px] text-slate-700">{p.phone || "—"}</td>
                        <td className="px-4 py-3"><p className="line-clamp-2 max-w-[220px] text-sm text-slate-700">{p.course || "—"}</p></td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${stage.tint}`}>{stage.label}</span>
                          {!p.open && <p className="mt-1 text-xs text-emerald-600">Ordered {ago(p.lastOrder.t)}</p>}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            title={`${p.count} unfinished ${p.count > 1 ? "tries" : "try"}`}
                            className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-sm font-bold tabular-nums ${p.count > 1 ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200" : "bg-slate-100 text-slate-600"}`}
                          >
                            {p.count}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <p className="text-sm text-slate-700">{ago(p.last)}</p>
                          <p className="text-xs text-slate-400">{dateTime(p.last)}</p>
                        </td>
                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            {p.phone && (
                              <a href={`tel:${p.phone}`} title="Call" aria-label={`Call ${p.name || p.phone}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-teal-700 transition hover:bg-teal-50"><FiPhone size={15} /></a>
                            )}
                            {wa && (
                              <a href={`https://wa.me/${wa}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer" title="WhatsApp" aria-label={`WhatsApp ${p.name || p.phone}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-[#128C4B] transition hover:bg-emerald-50"><FaWhatsapp size={17} /></a>
                            )}
                            <button onClick={() => remove(p)} title="Delete" aria-label={`Delete ${p.name || p.phone}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"><FiTrash2 size={15} /></button>
                            <button onClick={() => setOpenId(expanded ? "" : p.id)} aria-expanded={expanded} aria-label="Show history" className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                              <FiChevronDown size={16} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {expanded && (
                        <tr className="bg-slate-50/80">
                          <td colSpan={7} className="px-4 pb-4 pt-1">
                            <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 sm:ml-12">
                              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">History · {p.tries.length} {p.tries.length > 1 ? "visits" : "visit"}</p>
                              <ol className="relative space-y-3 border-l border-slate-200 pl-5">
                                {p.tries.map((a, i) => {
                                  const s = STAGES[stageOf(a)];
                                  const Icon = a.kind === "payment" ? FiCreditCard : FiEdit3;
                                  return (
                                    <li key={`${a.t}-${i}`} className="relative">
                                      <span className={`absolute -left-[31px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-white ${s.tint}`}><Icon size={11} aria-hidden="true" /></span>
                                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.tint}`}>{s.label}</span>
                                        <span className="text-xs text-slate-500">{dateTime(a.t)}</span>
                                        {a.source === "course-page" && <span className="text-xs text-slate-400">· from the course page</span>}
                                        {a.source === "checkout" && <span className="text-xs text-slate-400">· from the checkout page</span>}
                                      </div>
                                      <p className="mt-1 text-sm text-slate-700">
                                        {a.courseTitle || "Course"}
                                        {a.amount ? <span className="text-slate-500"> · {taka(a.amount)}</span> : null}
                                      </p>
                                      {(a.reason || a.tranId) && (
                                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                                          {a.reason && <span className="inline-flex items-center gap-1"><FiAlertCircle size={11} aria-hidden="true" /> {a.reason}</span>}
                                          {a.tranId && <span className="font-mono">{a.tranId}</span>}
                                        </p>
                                      )}
                                    </li>
                                  );
                                })}
                              </ol>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default IncompleteOrdersPage;
