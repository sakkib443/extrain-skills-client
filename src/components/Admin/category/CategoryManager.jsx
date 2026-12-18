"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FiAlertCircle, FiBook, FiEdit2, FiFolder, FiGrid, FiPlus, FiRefreshCw, FiSearch, FiTrash2 } from "react-icons/fi";
import { API, Button, ConfirmBox, Field, Modal, authHeaders, inputClass, useToast } from "@/components/Admin/course/adminUi";

const th = "px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500";
const idOf = (v) => (v && typeof v === "object" ? v._id : v);

// The category list. With `adding` (the "Add Category" menu item) it opens with the add box on top.
export default function CategoryManager({ adding = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const [toast, toastNode] = useToast();
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(adding ? { name: "" } : null); // { _id?, name }
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const get = (path) => fetch(`${API}/${path}`, { headers: authHeaders() }).then((r) => r.json());
      const [c, k] = await Promise.all([get("categories"), get("courses?status=all&limit=500")]);
      if (!c.success) throw new Error();
      setCategories(c.data || []);
      setCourses(k.data || []);
    } catch {
      toast("Could not load the categories. Try Refresh.", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);
   
  useEffect(() => { load(); }, [load]);

  const coursesOf = useMemo(() => {
    const map = {};
    courses.forEach((c) => { (map[idOf(c.category)] ||= []).push(c); });
    return map;
  }, [courses]);
  const q = search.trim().toLowerCase();
  const shown = categories.filter((c) => !q || c.name?.toLowerCase().includes(q));
  const empty = categories.filter((c) => !coursesOf[c._id]).length;

  const send = async (path, method, body) => {
    const res = await fetch(`${API}/categories/${path}`, { method, headers: authHeaders(), body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Something went wrong");
  };

  const open = (category) => { setError(""); setForm(category ? { _id: category._id, name: category.name } : { name: "" }); };
  const close = useCallback(() => {
    setForm(null);
    if (adding) router.replace(pathname.replace(/\/create$/, ""));
  }, [adding, pathname, router]);

  const save = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return setError("Write a name");
    setBusy(true);
    try {
      await (form._id ? send(form._id, "PATCH", { name }) : send("create-category", "POST", { name }));
      toast(form._id ? "Category saved" : "Category added");
      close();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await send(removing._id, "DELETE");
      toast("Category deleted");
      load();
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setRemoving(null);
      setBusy(false);
    }
  };

  const stats = [
    { label: "Categories", value: categories.length, Icon: FiGrid, tint: "bg-teal-50 text-teal-700" },
    { label: "Courses", value: courses.length, Icon: FiBook, tint: "bg-sky-50 text-sky-700" },
    { label: "Without a course", value: empty, Icon: FiAlertCircle, tint: "bg-amber-50 text-amber-700" },
  ];

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 outfit">Categories</h1>
          <p className="mt-0.5 text-sm text-slate-500">The groups visitors filter courses by on the website.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="light" onClick={load} disabled={loading}><FiRefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh</Button>
          <Button variant="teal" onClick={() => open()}><FiPlus size={15} /> Add category</Button>
        </div>
      </div>

      <div className="grid grid-cols-3 divide-x divide-slate-100 overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm">
        {stats.map(({ label, value, Icon, tint }) => (
          <div key={label} className="px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className={`hidden h-8 w-8 items-center justify-center rounded-lg sm:flex ${tint}`}><Icon size={15} aria-hidden="true" /></span>
              <p className="text-[13px] font-medium text-slate-500">{label}</p>
            </div>
            <p className="mt-2.5 text-[26px] font-bold leading-none tabular-nums text-slate-900 outfit">
              {loading ? <span className="inline-block h-7 w-12 animate-pulse rounded-md bg-slate-100" /> : value}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <p className="text-sm font-semibold text-slate-800">All categories</p>
          <div className="relative">
            <FiSearch size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search a category" aria-label="Search categories"
              className="w-64 rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/10" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50/60">
              <tr>
                <th className={th}>Category</th>
                <th className={th}>Courses</th>
                <th className={th}>In this category</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(5)].map((_, i) => <tr key={i}><td colSpan={4} className="px-4 py-3"><div className="h-9 animate-pulse rounded-lg bg-slate-50" /></td></tr>)
              ) : shown.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-16 text-center">
                  <FiGrid className="mx-auto mb-3 text-slate-300" size={34} />
                  <p className="font-semibold text-slate-700">{categories.length ? "No category matches" : "No categories yet"}</p>
                  <p className="mt-1 text-sm text-slate-500">{categories.length ? "Try another word." : "Add the first one to group your courses."}</p>
                </td></tr>
              ) : shown.map((c) => {
                const own = coursesOf[c._id] || [];
                return (
                  <tr key={c._id} className="transition hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700"><FiFolder size={15} aria-hidden="true" /></span>
                        <p className="text-sm font-semibold text-slate-900">{c.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm font-semibold tabular-nums text-slate-800">{own.length}</td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-[420px] truncate text-sm text-slate-500" title={own.map((k) => k.title).join(", ")}>
                        {own.length ? own.map((k) => k.title).join(", ") : <span className="text-slate-400">No course yet</span>}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => open(c)} aria-label={`Edit ${c.name}`} title="Edit" className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-teal-50 hover:text-teal-700"><FiEdit2 size={15} /></button>
                        <button onClick={() => setRemoving(c)} disabled={own.length > 0} aria-label={`Delete ${c.name}`} title={own.length ? "Move its courses to another category first" : "Delete"}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500"><FiTrash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {form && (
        <Modal title={form._id ? "Edit category" : "Add a category"} size="sm" onClose={close}>
          <form onSubmit={save}>
            <Field label="Name" required error={error}>
              <input autoFocus maxLength={60} value={form.name} onChange={(e) => { setError(""); setForm({ ...form, name: e.target.value }); }} placeholder="e.g. Digital Marketing" aria-label="Category name" className={inputClass} />
            </Field>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="light" onClick={close}>Cancel</Button>
              <Button type="submit" variant="teal" busy={busy}>{busy ? "Saving…" : form._id ? "Save" : "Add category"}</Button>
            </div>
          </form>
        </Modal>
      )}
      {removing && <ConfirmBox title="Delete this category?" text={`"${removing.name}" will be removed. No course uses it.`} busy={busy} onConfirm={remove} onCancel={() => setRemoving(null)} />}
      {toastNode}
    </div>
  );
}
