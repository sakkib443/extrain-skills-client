"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import UploadInput, { UploadButton } from "@/components/Shared/UploadInput";
import { FiArrowLeft, FiBold, FiEdit2, FiExternalLink, FiEye, FiImage, FiLink, FiList, FiMessageSquare, FiX } from "react-icons/fi";
import { API, Button, Field, Section, Segmented, Toggle, authHeaders, inputClass, useToast } from "@/components/Admin/course/adminUi";
import BlogBody from "@/components/blog/BlogBody";
import { BLOG_CATEGORIES, blogHref, readMinutes } from "@/lib/blog";

const EMPTY = { title: "", titleBn: "", slug: "", excerpt: "", excerptBn: "", content: "", contentBn: "", category: "", author: "", image: "", tags: [], status: "draft", featured: false };
// Only what the form holds; older posts may miss some of it
const toForm = (blog) => Object.fromEntries(Object.keys(EMPTY).map((k) => [k, blog[k] ?? EMPTY[k]]));

// Puts the formatting marks around, or in front of, what is selected in the text box
const TOOLS = [
  { label: "Heading", text: "H2", line: "## " },
  { label: "Small heading", text: "H3", line: "### " },
  { label: "Bold", Icon: FiBold, wrap: ["**", "**"], sample: "bold text" },
  { label: "List", Icon: FiList, line: "- " },
  { label: "Numbered list", text: "1.", line: "1. " },
  { label: "Quote", Icon: FiMessageSquare, line: "> " },
  { label: "Link", Icon: FiLink, wrap: ["[", "](https://)"], sample: "link text" },
];

const Editor = ({ value, onChange, label, placeholder }) => {
  const box = useRef(null);
  const [error, setError] = useState("");
  const apply = ({ line, wrap, sample }) => {
    const el = box.current;
    const value = el.value; // as it is now: a picture may have been uploading for a while
    let from = el.selectionStart;
    const to = el.selectionEnd;
    let next;
    if (line) {
      from = from ? value.lastIndexOf("\n", from - 1) + 1 : 0;
      next = value.slice(from, to).split("\n").map((l) => line + l).join("\n");
    } else {
      next = wrap[0] + (value.slice(from, to) || sample) + wrap[1];
    }
    el.focus();
    el.setSelectionRange(from, to);
    // insertText keeps Ctrl+Z working; the plain way is for browsers without it
    if (!document.execCommand("insertText", false, next)) onChange(value.slice(0, from) + next + value.slice(to));
  };
  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 transition focus-within:border-[#41bfb8] focus-within:ring-2 focus-within:ring-[#41bfb8]/20">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-0.5 border-b border-slate-200 bg-slate-50 px-2 py-1.5">
        {TOOLS.map((tool) => (
          <button key={tool.label} type="button" title={tool.label} aria-label={tool.label} onClick={() => apply(tool)} className="flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-md px-2 text-[13px] font-bold text-slate-600 transition hover:bg-white hover:text-teal-700">
            {tool.Icon ? <tool.Icon size={15} aria-hidden="true" /> : tool.text}
          </button>
        ))}
        <UploadButton label="Add a picture" onError={setError} onUploaded={(url) => apply({ wrap: ["\n![", `](${url})\n`], sample: "caption" })} className="flex h-8 min-w-8 cursor-pointer items-center justify-center gap-1 rounded-md px-2 text-[13px] font-bold text-slate-600 transition hover:bg-white hover:text-teal-700">
          <FiImage size={15} aria-hidden="true" />
        </UploadButton>
        {error && <p role="alert" className="self-center px-2 text-xs font-medium text-red-600">{error}</p>}
      </div>
      <textarea ref={box} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={18} className="block w-full resize-y bg-white px-4 py-3 text-[15px] leading-7 text-slate-800 outline-none placeholder:text-slate-400" />
    </div>
  );
};

// blog: the post being edited; none = a new one
export default function BlogForm({ blog }) {
  const router = useRouter();
  const list = usePathname().replace(/\/[^/]+\/?$/, "");
  const [toast, toastNode] = useToast();
  const [saved, setSaved] = useState(() => (blog ? toForm(blog) : EMPTY));
  const [data, setData] = useState(saved);
  const [errors, setErrors] = useState({});
  const [lang, setLang] = useState("main");
  const [preview, setPreview] = useState(false);
  const [tag, setTag] = useState("");
  const [busy, setBusy] = useState("");
  const dirty = JSON.stringify(data) !== JSON.stringify(saved);

  // A long text must not be lost by closing the tab
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (key) => (value) => {
    const next = value?.target ? value.target.value : value;
    setData((d) => ({ ...d, [key]: next }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const bn = lang === "bn";
  const key = (name) => (bn ? `${name}Bn` : name);

  const addTag = () => {
    const words = tag.split(",").map((t) => t.trim().replace(/^#/, "").slice(0, 40)).filter((t) => t && !data.tags.includes(t));
    if (words.length) set("tags")([...data.tags, ...new Set(words)].slice(0, 12));
    setTag("");
  };

  const save = async (status) => {
    const wrong = {};
    if (!data.title.trim()) wrong.title = "Write a title";
    if (!data.content.trim()) wrong.content = "Write the post";
    if (data.image.trim() && !/^(https?:\/\/\S+|\/\S+)$/.test(data.image.trim())) wrong.image = "Paste a full picture link (https://…)";
    setErrors(wrong);
    if (Object.keys(wrong).length) {
      if (wrong.title || wrong.content) { setLang("main"); setPreview(false); }
      return toast(Object.values(wrong)[0], "error");
    }
    setBusy(status);
    try {
      const res = await fetch(`${API}/blogs/${blog ? blog._id : "create"}`, { method: blog ? "PATCH" : "POST", headers: authHeaders(), body: JSON.stringify({ ...data, status }) });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.message || "Could not save the post");
      const now = toForm(result.data);
      setSaved(now);
      setData(now);
      toast(status === "draft" ? "Saved as a draft" : saved.status === "published" ? "Changes are live" : "Post published");
      // A new post goes on as that post, so a second save does not make a copy
      if (!blog) router.replace(`${list}/${result.data._id}`);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy("");
    }
  };

  const live = blog && saved.status === "published";
  const shownTitle = data[key("title")] || data.title;
  const shownContent = data[key("content")] || data.content;
  const shownSummary = data[key("excerpt")] || data.excerpt;

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href={list} aria-label="Back to all posts" className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 transition hover:bg-slate-50"><FiArrowLeft /></Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 outfit">{blog ? "Edit post" : "Write a post"}</h1>
            <p className="text-sm text-slate-500">{dirty ? "Not saved yet" : live ? "Live on the website" : blog ? "Draft, not on the website" : "Only a title and the text are needed"}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {live && <a href={blogHref({ ...blog, slug: saved.slug })} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"><FiExternalLink size={14} /> View</a>}
          <Button variant="light" onClick={() => setPreview((p) => !p)}>{preview ? <><FiEdit2 size={14} /> Back to writing</> : <><FiEye size={15} /> Preview</>}</Button>
          <Button variant="light" busy={!!busy} onClick={() => save("draft")}>{busy === "draft" ? "Saving…" : live ? "Move to drafts" : "Save draft"}</Button>
          <Button variant="teal" busy={!!busy} onClick={() => save("published")}>{busy === "published" ? "Saving…" : live ? "Save changes" : "Publish"}</Button>
        </div>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 max-w-sm">
            <Segmented label="Version" value={lang} onChange={setLang} options={[{ value: "main", label: "Main version" }, { value: "bn", label: "Bangla version" }]} />
          </div>
          {preview ? (
            <div className="mx-auto max-w-[740px] pb-6">
              <p className="text-sm font-semibold text-[#EA580C]">{data.category || "Other"}</p>
              <p className="mt-2 text-3xl font-bold leading-tight text-gray-800">{shownTitle || "Your title"}</p>
              {shownSummary && <p className="mt-3 text-lg leading-8 text-gray-600">{shownSummary}</p>}
              <p className="mt-3 text-[13px] text-gray-500">{data.author || "Extrain Skills"} · {readMinutes(shownContent)} min read</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {data.image && <img src={data.image} alt="" className="mt-6 aspect-[16/9] w-full rounded-md object-cover" />}
              <div className="mt-8">{shownContent ? <BlogBody content={shownContent} /> : <p className="text-slate-400">Nothing written yet.</p>}</div>
            </div>
          ) : (
            <div className="space-y-5">
              <p className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-[13px] text-slate-600">
                {bn ? "Optional. Visitors reading the site in Bangla see this. Whatever you leave empty shows the main version." : "Write in Bangla or English. Fill the Bangla version only when the post has both languages."}
              </p>
              <Field label="Title" required={!bn} error={!bn && errors.title}>
                <input aria-label="Title" value={data[key("title")]} onChange={set(key("title"))} maxLength={200} placeholder={bn ? "বাংলা শিরোনাম" : "What is this post about?"} className={`${inputClass} !text-lg font-semibold`} />
              </Field>
              <Field label="Short summary" hint={`Optional · ${data[key("excerpt")].length}/500`}>
                <textarea aria-label="Short summary" rows={2} maxLength={500} value={data[key("excerpt")]} onChange={set(key("excerpt"))} placeholder="One or two lines, shown on the card and when the link is shared" className={inputClass} />
              </Field>
              {/* Not a Field: its label would send clicks to the first toolbar button */}
              <div>
                <p className="mb-1.5 text-[13px] font-semibold text-slate-700">Post {!bn && <span className="text-red-500">*</span>}</p>
                <Editor key={lang} label="Post" value={data[key("content")]} onChange={set(key("content"))} placeholder={bn ? "এখানে লিখুন…" : "Start writing… Select some text and press a button above to format it."} />
                {!bn && errors.content && <p className="mt-1 text-xs font-medium text-red-600">{errors.content}</p>}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Section title="Cover picture">
            <Field label="Picture" hint="Wide, 1200 × 675" error={errors.image}>
              <UploadInput label="Cover picture" value={data.image} onChange={(image) => set("image")({ target: { value: image } })} />
            </Field>
            <div className="mt-3 flex aspect-[16/9] items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-300">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {data.image ? <img key={data.image} src={data.image} alt="This picture link does not open" className="h-full w-full object-cover text-center text-xs text-red-500" /> : <FiImage size={28} aria-hidden="true" />}
            </div>
          </Section>

          <Section title="Details">
            <div className="space-y-4">
              <Field label="Category">
                <select aria-label="Category" value={data.category} onChange={set("category")} className={inputClass}>
                  <option value="">Choose one</option>
                  {[...new Set([...BLOG_CATEGORIES, ...(data.category ? [data.category] : [])])].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Author"><input aria-label="Author" value={data.author} onChange={set("author")} maxLength={80} placeholder="Extrain Skills" className={inputClass} /></Field>
              <Field label="Tags" hint="Press Enter after each">
                <input aria-label="Add a tag" value={tag} onChange={(e) => setTag(e.target.value)} onBlur={addTag} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())} placeholder="freelancing" className={inputClass} />
                {data.tags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {data.tags.map((t) => (
                      <span key={t} className="inline-flex items-center gap-1 rounded-md bg-slate-100 py-1 pl-2 pr-1 text-[13px] text-slate-700">
                        {t}
                        <button type="button" aria-label={`Remove ${t}`} onClick={() => set("tags")(data.tags.filter((x) => x !== t))} className="cursor-pointer rounded p-0.5 text-slate-400 hover:text-red-600"><FiX size={13} /></button>
                      </span>
                    ))}
                  </div>
                )}
              </Field>
              <Field label="Address" hint="Optional">
                <div className="flex items-center rounded-lg border border-slate-300 bg-white focus-within:border-[#41bfb8] focus-within:ring-2 focus-within:ring-[#41bfb8]/20">
                  <span className="pl-3.5 text-sm text-slate-400">/blogs/</span>
                  <input aria-label="Address" value={data.slug} onChange={set("slug")} maxLength={200} placeholder="made from the title" className="w-full min-w-0 bg-transparent py-2.5 pr-3 text-sm text-slate-800 outline-none placeholder:text-slate-400" />
                </div>
                {live && data.slug !== saved.slug && <p className="mt-1 text-xs font-medium text-amber-700">Links already shared will stop working.</p>}
              </Field>
              <Toggle checked={data.featured} onChange={set("featured")} label="Featured" hint="Shown large on top of the blog page" />
            </div>
          </Section>
        </div>
      </div>
      {toastNode}
    </div>
  );
}
