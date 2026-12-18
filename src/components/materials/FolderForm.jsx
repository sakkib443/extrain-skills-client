"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FiArrowLeft, FiExternalLink, FiFileText, FiLink, FiPlus, FiSave, FiTrash2, FiUploadCloud, FiVideo } from "react-icons/fi";
import { Button, Field, Section, inputClass, useToast } from "@/components/Admin/course/adminUi";
import { fileLink, isUpload, recordingsOf } from "./folders";
import { call, useBatchFolders } from "./staff";
import { UploadButton } from "@/components/Shared/UploadInput";
import { MAX_MB, uploadFile } from "@/lib/upload";

const ACCEPT = ".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.csv,.txt,.zip,.rar,.png,.jpg,.jpeg,.webp,.gif";
const NOT_A_LINK = "Paste the full link (https://…)";
const isLink = (url) => /^https?:\/\/\S+$/i.test(url.trim());
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

// Makes a class folder; on an address with a class in it, edits that one
export default function FolderPage() {
  const { classId } = useParams();
  const { loading, error, batch, folders, base } = useBatchFolders();
  const folder = classId && folders.find((f) => f._id === classId);
  if (loading) return <div className="h-96 animate-pulse rounded-xl bg-slate-100" />;
  if (error || (classId && !folder)) return <p className="rounded-xl border border-slate-200 bg-white px-4 py-16 text-center text-sm font-semibold text-slate-700">{error || "Class folder not found"}</p>;
  return <Form batch={batch} folder={folder} next={Math.max(0, ...folders.map((f) => f.number)) + 1} base={base} />;
}

function Form({ batch, folder, next, base }) {
  const router = useRouter();
  const [toast, toastNode] = useToast();
  const [form, setForm] = useState(() => ({
    number: folder?.number || next,
    name: folder?.name || "",
    date: folder?.date ? String(folder.date).slice(0, 10) : today(),
    topic: folder?.topic || "",
    notes: folder?.notes || "",
    meetingLink: folder?.meetingLink || "",
    venue: folder?.venue || "",
    recordings: folder ? recordingsOf(folder).map(({ title, url, addedAt }) => ({ title, url, addedAt })) : [],
    materials: (folder?.materials || []).map(({ title, fileUrl, fileType }) => ({ title, fileUrl, fileType })),
  }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploads, setUploads] = useState([]); // files on their way up: { key, name, percent }
  const [over, setOver] = useState(false);
  const [videoBusy, setVideoBusy] = useState(false);
  const [video, setVideo] = useState({ title: "", url: "" }); // the link being typed
  const [extra, setExtra] = useState({ title: "", url: "" });

  const clear = (...keys) => setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !keys.includes(k))));
  const set = (changes) => {
    setForm((f) => ({ ...f, ...changes }));
    clear(...Object.keys(changes));
  };
  const rename = (key, i, title) => set({ [key]: form[key].map((x, n) => (n === i ? { ...x, title } : x)) });
  const drop = (key, i) => set({ [key]: form[key].filter((_, n) => n !== i) });
  const back = folder ? `${base}/${folder._id}` : base;

  // A typed link is also taken on Save, so forgetting "Add" loses nothing
  const withVideo = () =>
    video.url.trim() ? [...form.recordings, { title: video.title.trim() || (form.recordings.length ? `Part ${form.recordings.length + 1}` : "Class recording"), url: video.url.trim() }] : form.recordings;
  const withExtra = () =>
    extra.url.trim() ? [...form.materials, { title: extra.title.trim() || extra.url.trim().slice(0, 200), fileUrl: extra.url.trim(), fileType: "link" }] : form.materials;
  const addVideo = () => {
    if (!isLink(video.url)) return setErrors((e) => ({ ...e, video: NOT_A_LINK }));
    set({ recordings: withVideo() });
    setVideo({ title: "", url: "" });
  };
  const addExtra = () => {
    if (!isLink(extra.url)) return setErrors((e) => ({ ...e, extra: NOT_A_LINK }));
    set({ materials: withExtra() });
    setExtra({ title: "", url: "" });
  };

  const upload = async (file) => {
    const key = `${file.name}-${Math.random()}`;
    setUploads((all) => [...all, { key, name: file.name, percent: 0 }]);
    try {
      const { url, type } = await uploadFile(file, "file", (percent) => setUploads((all) => all.map((u) => (u.key === key ? { ...u, percent } : u))));
      setForm((f) => ({ ...f, materials: [...f.materials, { title: file.name.replace(/\.[^.]+$/, "").slice(0, 200), fileUrl: url, fileType: type }] }));
    } catch (e) {
      toast(`${file.name}: ${e.message}`, "error");
    }
    setUploads((all) => all.filter((u) => u.key !== key));
  };
  const take = (list) => [...list].forEach(upload);

  const save = async () => {
    const found = {};
    if (!(Number(form.number) >= 1)) found.number = "Write the class number";
    if (!form.date) found.date = "Choose the date";
    if (form.meetingLink.trim() && !isLink(form.meetingLink)) found.meetingLink = NOT_A_LINK;
    if (video.url.trim() && !isLink(video.url)) found.video = NOT_A_LINK;
    if (extra.url.trim() && !isLink(extra.url)) found.extra = NOT_A_LINK;
    if ([...form.recordings, ...form.materials].some((x) => !x.title.trim())) found.titles = "Every file and recording needs a name";
    setErrors(found);
    if (Object.keys(found).length) return toast(Object.values(found)[0], "error");
    setSaving(true);
    try {
      const body = { ...form, number: Number(form.number), recordings: withVideo(), materials: withExtra() };
      const { data } = await (folder ? call(`/classes/folder/${folder._id}`, "PATCH", body) : call(`/classes/folders/${batch._id}`, "POST", body));
      router.push(`${base}/${data._id}`);
    } catch (e) {
      toast(e.message, "error");
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link href={back} aria-label="Back" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"><FiArrowLeft size={16} /></Link>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-slate-900 outfit">{folder ? `Edit Class ${folder.number}` : "New class folder"}</h1>
            <p className="truncate text-sm text-slate-500"><span className="font-mono font-semibold text-teal-700">{batch.id}</span> · {batch.name || batch.courseName}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="light" onClick={() => router.push(back)}>Cancel</Button>
          <Button variant="teal" busy={saving} disabled={uploads.length > 0 || videoBusy} onClick={save}>
            <FiSave size={15} /> {saving ? "Saving…" : uploads.length || videoBusy ? "Uploading…" : folder ? "Save changes" : "Create folder"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-2">
        <Section title="Class details">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[130px_minmax(0,1fr)]">
              <Field label="Class number" required error={errors.number}>
                <input type="number" min={1} max={999} aria-label="Class number" value={form.number} onChange={(e) => set({ number: e.target.value })} className={inputClass} />
              </Field>
              <Field label="Class name" hint="Optional">
                <input aria-label="Class name" maxLength={200} value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Introduction to HTML" className={inputClass} />
              </Field>
            </div>
            <Field label="Class date" required error={errors.date}>
              <input type="date" aria-label="Class date" value={form.date} onChange={(e) => set({ date: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Topics" hint="Optional">
              <textarea aria-label="Topics" rows={3} maxLength={3000} value={form.topic} onChange={(e) => set({ topic: e.target.value })} placeholder="What this class teaches" className={inputClass} />
            </Field>
            <Field label="Notes" hint="Optional">
              <textarea aria-label="Notes" rows={8} maxLength={50000} value={form.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Any text for the students: class notes, homework, prompts, links" className={inputClass} />
            </Field>
          </div>
        </Section>

        <div className="space-y-4">
          <Section title="Class link and recordings">
            <div className="space-y-5">
              <Field label="Class link (Zoom or Google Meet)" hint="Optional" error={errors.meetingLink}>
                <input aria-label="Class link" value={form.meetingLink} onChange={(e) => set({ meetingLink: e.target.value })} placeholder="https://meet.google.com/…" className={inputClass} />
              </Field>
              {(batch.courseId?.type === "Offline" || form.venue) && (
                <Field label="Where the class is held" hint="Optional">
                  <input aria-label="Where the class is held" maxLength={300} value={form.venue} onChange={(e) => set({ venue: e.target.value })} placeholder="Room and address" className={inputClass} />
                </Field>
              )}
              <div className="space-y-2">
                <p className="text-[13px] font-semibold text-slate-700">Recordings</p>
                {form.recordings.map((r, i) => (
                  <Item key={i} Icon={FiVideo} tint="text-rose-600" what={`recording ${i + 1}`} title={r.title} href={fileLink(r.url)} onRename={(t) => rename("recordings", i, t)} onRemove={() => drop("recordings", i)} />
                ))}
                <AddLink value={video} onChange={(v) => { setVideo(v); clear("video"); }} onAdd={addVideo} error={errors.video} name="Recording" titleHint="Part 1" urlHint="YouTube, Google Drive or Vimeo link" />
                <UploadButton
                  kind="video" label="Upload a recording" onBusy={setVideoBusy} onError={(message) => message && toast(message, "error")}
                  onUploaded={(url, file) => setForm((f) => ({ ...f, recordings: [...f.recordings, { title: video.title.trim() || file.name.replace(/\.[^.]+$/, "").slice(0, 200), url }] }))}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-wait"
                >
                  <FiUploadCloud size={15} className="text-teal-700" aria-hidden="true" /> Upload a video
                </UploadButton>
              </div>
            </div>
          </Section>

          <Section title="Files and other materials" text={`PDF, slides, Word, Excel, ZIP or pictures, up to ${MAX_MB.file} MB each.`}>
            <div className="space-y-3">
              <label
                onDragOver={(e) => { e.preventDefault(); setOver(true); }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
                className={`relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-7 text-center transition focus-within:border-teal-500 ${over ? "border-teal-500 bg-teal-50" : "border-slate-300 hover:border-teal-400 hover:bg-slate-50"}`}
              >
                <input type="file" multiple accept={ACCEPT} aria-label="Upload files" className="sr-only" onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
                <FiUploadCloud size={26} className="text-teal-700" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold text-slate-700">Choose files or drop them here</span>
              </label>
              {uploads.map((u) => (
                <div key={u.key} role="status" className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-3">
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-600">{u.name}</span>
                  <span className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100"><span className="block h-full bg-teal-600 transition-[width]" style={{ width: `${u.percent}%` }} /></span>
                  <span className="w-10 text-right text-xs tabular-nums text-slate-500">{u.percent}%</span>
                </div>
              ))}
              {form.materials.map((m, i) => (
                <Item key={i} Icon={isUpload(m.fileUrl) ? FiFileText : FiLink} tint="text-teal-700" what={`file ${i + 1}`} title={m.title} type={m.fileType} href={fileLink(m.fileUrl)} onRename={(t) => rename("materials", i, t)} onRemove={() => drop("materials", i)} />
              ))}
              <AddLink value={extra} onChange={(v) => { setExtra(v); clear("extra"); }} onAdd={addExtra} error={errors.extra} name="Link" titleHint="Practice files" urlHint="Google Drive or any other link" />
            </div>
          </Section>
        </div>
      </div>
      {toastNode}
    </div>
  );
}

const iconButton = "flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition";

// An added recording or file: its name can be changed in place
const Item = ({ Icon, tint, what, title, type, href, onRename, onRemove }) => (
  <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
    <Icon className={`shrink-0 ${tint}`} size={15} aria-hidden="true" />
    <input aria-label={`Name of ${what}`} maxLength={200} value={title} onChange={(e) => onRename(e.target.value)} className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-1 text-sm font-medium text-slate-800 outline-none transition hover:bg-slate-50 focus:bg-slate-50 focus:ring-2 focus:ring-[#41bfb8]/30" />
    {type && <span className="text-[11px] font-semibold uppercase text-slate-400">{type}</span>}
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${what}`} className={`${iconButton} hover:bg-slate-100 hover:text-slate-700`}><FiExternalLink size={14} /></a>
    <button type="button" onClick={onRemove} aria-label={`Remove ${what}`} className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}><FiTrash2 size={14} /></button>
  </div>
);

const AddLink = ({ value, onChange, onAdd, error, name, titleHint, urlHint }) => {
  const onKeyDown = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    onAdd();
  };
  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]">
        <input aria-label={`${name} name`} maxLength={200} value={value.title} onChange={(e) => onChange({ ...value, title: e.target.value })} onKeyDown={onKeyDown} placeholder={titleHint} className={inputClass} />
        <input aria-label={`${name} address`} value={value.url} onChange={(e) => onChange({ ...value, url: e.target.value })} onKeyDown={onKeyDown} placeholder={urlHint} className={inputClass} />
        <Button variant="light" onClick={onAdd} aria-label={`Add ${name.toLowerCase()}`}><FiPlus size={14} /> Add</Button>
      </div>
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
};
