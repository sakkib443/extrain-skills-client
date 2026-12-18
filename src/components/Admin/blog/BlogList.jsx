"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiCheckCircle, FiEdit2, FiExternalLink, FiEye, FiFileText, FiPlus, FiRefreshCw, FiSearch, FiStar, FiTrash2 } from "react-icons/fi";
import { API, Button, ConfirmBox, authHeaders, useToast } from "@/components/Admin/course/adminUi";
import { blogDate, blogHref } from "@/lib/blog";

const TABS = [{ key: "all", label: "All" }, { key: "published", label: "Published" }, { key: "draft", label: "Drafts" }];
const th = "px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500";
const iconBtn = "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition";

export default function BlogList() {
  const base = usePathname().replace(/\/$/, ""); // the admin's or the training manager's blog folder
  const [toast, toastNode] = useToast();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetch(`${API}/blogs/manage`, { headers: authHeaders() }).then((r) => r.json());
      if (!data.success) throw new Error();
      setBlogs(data.data || []);
    } catch {
      toast("Could not load the posts. Try Refresh.", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);
   
  useEffect(() => { load(); }, [load]);

  const send = async (id, method, body) => {
    const res = await fetch(`${API}/blogs/${id}`, { method, headers: authHeaders(), body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Something went wrong");
    return data.data;
  };

  const change = async (blog, body, message) => {
    setBusy(blog._id);
    try {
      const saved = await send(blog._id, "PATCH", body);
      setBlogs((list) => list.map((b) => (b._id === saved._id ? saved : b)));
      toast(message);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy("");
    }
  };

  const remove = async () => {
    setBusy(removing._id);
    try {
      await send(removing._id, "DELETE");
      setBlogs((list) => list.filter((b) => b._id !== removing._id));
      toast("Post deleted");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setRemoving(null);
      setBusy("");
    }
  };

  const counts = { all: blogs.length, published: blogs.filter((b) => b.status === "published").length, draft: blogs.filter((b) => b.status === "draft").length };
  const q = search.trim().toLowerCase();
  const shown = blogs.filter((b) => (tab === "all" || b.status === tab) && (!q || [b.title, b.titleBn, b.category, b.author].some((v) => v?.toLowerCase().includes(q))));

  const stats = [
    { label: "All posts", value: counts.all, Icon: FiFileText, tint: "bg-teal-50 text-teal-700" },
    { label: "Published", value: counts.published, Icon: FiCheckCircle, tint: "bg-emerald-50 text-emerald-700" },
    { label: "Drafts", value: counts.draft, Icon: FiEdit2, tint: "bg-amber-50 text-amber-700" },
    { label: "Featured", value: blogs.filter((b) => b.featured).length, Icon: FiStar, tint: "bg-orange-50 text-orange-700" },
  ];

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 outfit">Blog posts</h1>
          <p className="mt-0.5 text-sm text-slate-500">Published posts show on the website. Drafts stay here.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="light" onClick={load} disabled={loading}><FiRefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh</Button>
          <a href="/blogs" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"><FiExternalLink size={14} /> Open blog page</a>
          <Link href={`${base}/create`} className="inline-flex items-center gap-2 rounded-lg bg-[#0b7f79] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#096a65]"><FiPlus size={15} /> Write a post</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm lg:grid-cols-4">
        {stats.map(({ label, value, Icon, tint }, i) => (
          <div key={label} className={`px-4 py-3.5 ${i % 2 ? "border-l border-slate-100" : ""} ${i > 1 ? "border-t border-slate-100 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
            <div className="flex items-center gap-2.5">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tint}`}><Icon size={15} aria-hidden="true" /></span>
              <p className="text-[13px] font-medium text-slate-500">{label}</p>
            </div>
            <p className="mt-2.5 text-[26px] font-bold leading-none tabular-nums text-slate-900 outfit">
              {loading ? <span className="inline-block h-7 w-12 animate-pulse rounded-md bg-slate-100" /> : value}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 pt-2">
          <div className="-mb-px flex gap-1 overflow-x-auto" role="tablist">
            {TABS.map((t) => (
              <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
                className={`flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition ${tab === t.key ? "border-teal-600 text-teal-700" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
                {t.label}
                <span className={`rounded-full px-1.5 py-px text-[11px] tabular-nums ${tab === t.key ? "bg-teal-50 text-teal-700" : "bg-slate-100 text-slate-500"}`}>{loading ? "–" : counts[t.key]}</span>
              </button>
            ))}
          </div>
          <div className="relative pb-2">
            <FiSearch size={14} className="pointer-events-none absolute left-3 top-[calc(50%-4px)] -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, category or author" aria-label="Search posts"
              className="w-64 rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/10" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50/60">
              <tr>
                <th className={th}>Post</th>
                <th className={th}>Category</th>
                <th className={th}>Author</th>
                <th className={th}>Date</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(4)].map((_, i) => <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-12 animate-pulse rounded-lg bg-slate-50" /></td></tr>)
              ) : shown.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-16 text-center">
                  <FiFileText className="mx-auto mb-3 text-slate-300" size={34} />
                  <p className="font-semibold text-slate-700">{blogs.length ? "No post matches" : "No posts yet"}</p>
                  <p className="mt-1 text-sm text-slate-500">{blogs.length ? "Try another word or tab." : "Write the first one and it shows on the website."}</p>
                </td></tr>
              ) : shown.map((b) => (
                <tr key={b._id} className="transition hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-slate-100 text-slate-300">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {b.image ? <img src={b.image} alt="" className="h-full w-full object-cover" /> : <FiFileText size={18} aria-hidden="true" />}
                      </span>
                      <Link href={`${base}/${b._id}`} className="line-clamp-2 max-w-[360px] text-sm font-semibold text-slate-900 hover:text-teal-700">{b.title}</Link>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{b.category}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{b.author}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">{blogDate(b.createdAt)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-md px-2 py-1 text-xs font-semibold ${b.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{b.status === "published" ? "Published" : "Draft"}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {b.status === "draft" ? (
                        <button disabled={busy === b._id} onClick={() => change(b, { status: "published" }, "Post published")} className="mr-1 cursor-pointer rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-teal-700 transition hover:bg-teal-50 disabled:opacity-50">Publish</button>
                      ) : (
                        <a href={blogHref(b)} target="_blank" rel="noopener noreferrer" aria-label={`View ${b.title}`} title="View on the website" className={`${iconBtn} hover:bg-sky-50 hover:text-sky-700`}><FiEye size={15} /></a>
                      )}
                      <button disabled={busy === b._id} onClick={() => change(b, { featured: !b.featured }, b.featured ? "Removed from featured" : "Set as featured")} aria-pressed={!!b.featured} aria-label={`Feature ${b.title}`} title={b.featured ? "Featured: shown large on top" : "Show large on top of the blog page"}
                        className={`${iconBtn} hover:bg-orange-50 hover:text-orange-600 ${b.featured ? "!text-orange-500" : ""}`}><FiStar size={15} className={b.featured ? "fill-current" : ""} /></button>
                      <Link href={`${base}/${b._id}`} aria-label={`Edit ${b.title}`} title="Edit" className={`${iconBtn} hover:bg-teal-50 hover:text-teal-700`}><FiEdit2 size={15} /></Link>
                      <button onClick={() => setRemoving(b)} aria-label={`Delete ${b.title}`} title="Delete" className={`${iconBtn} hover:bg-rose-50 hover:text-rose-600`}><FiTrash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {removing && <ConfirmBox title="Delete this post?" text={`"${removing.title}" will be removed for good, also from the website.`} busy={busy === removing._id} onConfirm={remove} onCancel={() => setRemoving(null)} />}
      {toastNode}
    </div>
  );
}
