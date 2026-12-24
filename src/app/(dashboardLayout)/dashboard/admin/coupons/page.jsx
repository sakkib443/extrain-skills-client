"use client";

import { useCallback, useEffect, useState } from "react";
import { FiEdit3, FiPlus, FiRefreshCw, FiTag, FiTrash2, FiX } from "react-icons/fi";
import API_BASE_URL from "@/config/api";
import { request } from "@/components/Admin/orders/orderUtils";

// Coupons: a set amount of taka off a course's price in the order form. "Filled in by itself" puts the
// coupon in everyone's order form; otherwise the buyer has to type the code.

const EMPTY = { code: "", amount: "", courseIds: [], autoApply: false, isActive: true, expiresAt: "", maxUses: "", note: "" };
const taka = (n) => `৳${Number(n || 0).toLocaleString("en-US")}`;
const day = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
// <input type="date"> wants yyyy-mm-dd; the coupon ends at the end of that day, Dhaka time
const toInput = (t) => (t ? new Date(new Date(t).getTime() + 6 * 3600000).toISOString().slice(0, 10) : "");
const fromInput = (d) => (d ? `${d}T23:59:59+06:00` : "");

const stateOf = (c) => {
  if (!c.isActive) return { label: "Off", cls: "bg-slate-100 text-slate-600" };
  if (c.expiresAt && new Date(c.expiresAt) < new Date()) return { label: "Expired", cls: "bg-rose-50 text-rose-700" };
  if (c.maxUses && c.used >= c.maxUses) return { label: "Used up", cls: "bg-amber-50 text-amber-700" };
  return { label: "On", cls: "bg-emerald-50 text-emerald-700" };
};

export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null); // null: closed; { ...fields, _id? }
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await request("/coupons");
      setCoupons(data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(load);
    fetch(`${API_BASE_URL}/courses?status=all`, { headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` } })
      .then((r) => r.json())
      .then(({ data }) => setCourses(Array.isArray(data) ? data : data?.courses || []))
      .catch(() => {});
  }, [load]);

  const edit = (c) =>
    setForm({
      _id: c._id,
      code: c.code,
      amount: String(c.amount),
      courseIds: (c.courseIds || []).map((x) => String(x._id || x)),
      autoApply: Boolean(c.autoApply),
      isActive: Boolean(c.isActive),
      expiresAt: toInput(c.expiresAt),
      maxUses: c.maxUses ? String(c.maxUses) : "",
      note: c.note || "",
    });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const body = {
      code: form.code.trim(),
      amount: Number(form.amount),
      courseIds: form.courseIds,
      autoApply: form.autoApply,
      isActive: form.isActive,
      expiresAt: fromInput(form.expiresAt),
      maxUses: form.maxUses ? Number(form.maxUses) : null,
      note: form.note.trim(),
    };
    try {
      if (form._id) await request(`/coupons/${form._id}`, "PATCH", body);
      else await request("/coupons", "POST", body);
      setForm(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (c) => {
    try {
      await request(`/coupons/${c._id}`, "PATCH", { isActive: !c.isActive });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete the coupon ${c.code}? This cannot be undone.`)) return;
    try {
      await request(`/coupons/${c._id}`, "DELETE");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const field = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20";

  return (
    <div className="space-y-5 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold text-slate-900"><FiTag /> Coupons</h1>
          <p className="text-sm text-slate-500">Taka off a course in the order form. Received and Given off count paid orders only; the same money is in Orders, the Dashboard and Analytics.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
            <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
          </button>
          <button onClick={() => setForm({ ...EMPTY })} className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800">
            <FiPlus /> New coupon
          </button>
        </div>
      </div>

      {error && <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Off</th>
              <th className="px-4 py-3">Courses</th>
              <th className="px-4 py-3">How</th>
              <th className="px-4 py-3">Used</th>
              <th className="px-4 py-3">Paid orders</th>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3">Given off</th>
              <th className="px-4 py-3">Ends</th>
              <th className="px-4 py-3">State</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!loading && coupons.length === 0 && (
              <tr><td colSpan={11} className="px-4 py-8 text-center text-slate-500">No coupons yet.</td></tr>
            )}
            {coupons.map((c) => {
              const st = stateOf(c);
              return (
                <tr key={c._id} className="align-top">
                  <td className="px-4 py-3">
                    <span className="font-mono font-semibold text-slate-900">{c.code}</span>
                    {c.note && <span className="block text-xs text-slate-500">{c.note}</span>}
                  </td>
                  <td className="px-4 py-3 font-medium">{taka(c.amount)}</td>
                  <td className="px-4 py-3 text-slate-600">{c.courseIds?.length ? c.courseIds.map((x) => x.title || "Course").join(", ") : "All courses"}</td>
                  <td className="px-4 py-3 text-slate-600">{c.autoApply ? "Filled in by itself" : "Buyer types the code"}</td>
                  <td className="px-4 py-3 text-slate-600">{c.used || 0}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                  <td className="px-4 py-3 text-slate-600">{c.report?.paidOrders || 0}{c.report?.orders > c.report?.paidOrders ? <span className="block text-xs text-amber-600">{c.report.orders - c.report.paidOrders} not paid yet</span> : null}</td>
                  <td className="px-4 py-3 font-medium text-emerald-700">{taka(c.report?.received)}</td>
                  <td className="px-4 py-3 text-slate-600">{taka(c.report?.given)}</td>
                  <td className="px-4 py-3 text-slate-600">{c.expiresAt ? day(c.expiresAt) : "Never"}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${st.cls}`}>{st.label}</span></td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button onClick={() => toggle(c)} className="mr-2 rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50">{c.isActive ? "Turn off" : "Turn on"}</button>
                    <button onClick={() => edit(c)} title="Edit" className="mr-1 rounded-md p-1.5 text-slate-600 hover:bg-slate-100"><FiEdit3 /></button>
                    <button onClick={() => remove(c)} title="Delete" className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"><FiTrash2 /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setForm(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-lg bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">{form._id ? "Edit coupon" : "New coupon"}</h2>
              <button type="button" onClick={() => setForm(null)} className="rounded-md p-1 text-slate-500 hover:bg-slate-100"><FiX /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium text-slate-700">Code
                <input required value={form.code} onChange={(e) => set("code", e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))} maxLength={40} placeholder="AI100" className={`${field} font-mono uppercase`} />
              </label>
              <label className="block text-sm font-medium text-slate-700">Taka off
                <input required type="number" min={1} value={form.amount} onChange={(e) => set("amount", e.target.value)} placeholder="100" className={field} />
              </label>
            </div>
            <div className="block text-sm font-medium text-slate-700">Courses
              <span className="block text-xs font-normal text-slate-500">None ticked: every course.</span>
              <div className="mt-1 max-h-40 space-y-1 overflow-y-auto rounded-md border border-slate-200 p-2">
                {courses.map((c) => (
                  <label key={c._id} className="flex items-center gap-2 text-sm font-normal text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.courseIds.includes(String(c._id))}
                      onChange={(e) => set("courseIds", e.target.checked ? [...form.courseIds, String(c._id)] : form.courseIds.filter((id) => id !== String(c._id)))}
                    />
                    {c.title}
                  </label>
                ))}
              </div>
            </div>
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input type="checkbox" className="mt-1" checked={form.autoApply} onChange={(e) => set("autoApply", e.target.checked)} />
              <span><span className="font-medium">Fill in by itself</span><span className="block text-xs text-slate-500">Everyone opening the order form gets this coupon already applied.</span></span>
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} /> On
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium text-slate-700">Last day (optional)
                <input type="date" value={form.expiresAt} onChange={(e) => set("expiresAt", e.target.value)} className={field} />
              </label>
              <label className="block text-sm font-medium text-slate-700">Most uses (optional)
                <input type="number" min={1} value={form.maxUses} onChange={(e) => set("maxUses", e.target.value)} className={field} />
              </label>
            </div>
            <label className="block text-sm font-medium text-slate-700">Note (optional)
              <input value={form.note} onChange={(e) => set("note", e.target.value)} maxLength={200} className={field} />
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setForm(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
              <button disabled={saving} className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60">{saving ? "Saving…" : "Save"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
