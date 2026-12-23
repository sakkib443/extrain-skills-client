"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiArrowLeft, FiArrowRight, FiCalendar, FiClock, FiDownload, FiExternalLink, FiEye, FiFile, FiFileText, FiImage, FiLink, FiMapPin, FiPlay, FiUsers, FiVideo, FiX } from "react-icons/fi";
import YouTubePlayer from "@/components/learn/YouTubePlayer";
import { youtubeId } from "@/components/Admin/course/adminUi";
import PdfPages from "./PdfPages";
import { canView, dayText, embedOf, fileLink, isUpload, kindOf, plural, recordingsOf } from "./folders";
import ProtectedVideo from "@/components/learn/ProtectedVideo";

const box = "rounded-xl border border-slate-200 bg-white shadow-sm";
const small = "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold transition";

// Text as it was typed, with its links made clickable
const Written = ({ children }) => (
  <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-700">
    {String(children).split(/(https?:\/\/[^\s<>"')]+)/g).map((part, i) =>
      i % 2 ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="font-medium text-teal-700 underline underline-offset-2">{part}</a> : part)}
  </p>
);

function Player({ recording }) {
  const id = youtubeId(recording.url);
  const embed = embedOf(recording.url);
  if (id) return <YouTubePlayer videoId={id} title={recording.title} />;
  if (embed) return <iframe src={embed} title={recording.title} allow="autoplay; fullscreen" allowFullScreen className="aspect-video w-full" />;
  if (/\.(mp4|webm|ogg|mov)(\?|$)/i.test(recording.url)) return <ProtectedVideo url={recording.url} className="aspect-video w-full" />;
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="text-sm text-slate-300">This recording opens on its own page.</p>
      <a href={recording.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-800"><FiExternalLink size={14} /> Open recording</a>
    </div>
  );
}

// A text file, shown in the site's own letters
function TextFile({ url }) {
  const [text, setText] = useState("Loading…");
  useEffect(() => {
    fetch(url).then((r) => (r.ok ? r.text() : Promise.reject())).then(setText, () => setText("This file could not be opened. Try downloading it."));
  }, [url]);
  return <div className="min-h-0 flex-1 overflow-auto p-5 sm:p-8"><div className="mx-auto max-w-3xl"><Written>{text}</Written></div></div>;
}

function Viewer({ file, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    const before = document.body.style.overflow;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = before;
    };
  }, [onClose]);
  const url = fileLink(file.fileUrl);
  const kind = kindOf(file);
  return (
    <div role="dialog" aria-modal="true" aria-label={file.title} className="fixed inset-0 z-[60] flex flex-col bg-slate-900/80 sm:p-5" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col overflow-hidden bg-white sm:rounded-xl">
        <header className="flex items-center gap-2 border-b border-slate-200 px-4 py-2.5">
          <p className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">{file.title}</p>
          {kind !== "text" && <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open in a new tab" className={`${small} text-slate-600 hover:bg-slate-100`}><FiExternalLink size={14} /> <span className="hidden sm:inline">New tab</span></a>}
          {isUpload(file.fileUrl) && <a href={`${url}?download`} aria-label="Download" className={`${small} bg-[#0b7f79] text-white hover:bg-[#096a65]`}><FiDownload size={14} /> <span className="hidden sm:inline">Download</span></a>}
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"><FiX size={18} /></button>
        </header>
        {kind === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <div className="flex min-h-0 flex-1 items-center justify-center bg-slate-100 p-3"><img src={url} alt={file.title} className="max-h-full max-w-full object-contain" /></div>
        ) : kind === "text" ? <TextFile url={url} /> : kind === "pdf" && isUpload(file.fileUrl) ? <PdfPages url={url} title={file.title} /> : (
          <iframe src={kind === "embed" ? embedOf(file.fileUrl) : url} title={file.title} className="min-h-0 w-full flex-1 bg-slate-100" />
        )}
      </div>
    </div>
  );
}

const LOOKS = {
  pdf: [FiFileText, "bg-rose-50 text-rose-600"],
  image: [FiImage, "bg-violet-50 text-violet-600"],
  text: [FiFileText, "bg-sky-50 text-sky-700"],
  link: [FiLink, "bg-teal-50 text-teal-700"],
  other: [FiFile, "bg-amber-50 text-amber-700"],
};
const tileButton = "flex flex-1 cursor-pointer items-center justify-center gap-1.5 py-2.5 text-[13px] font-semibold transition";

// A file or link: look at it here, or download it
function FileTile({ file: m, onView }) {
  const uploaded = isUpload(m.fileUrl);
  const [Icon, tint] = LOOKS[uploaded || kindOf(m) === "pdf" || kindOf(m) === "image" ? kindOf(m) : "link"];
  return (
    <li className="flex flex-col overflow-hidden rounded-lg border border-slate-200 transition hover:border-teal-300 hover:shadow-sm">
      <div className="flex flex-1 items-center gap-3 p-3.5">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${tint}`}><Icon size={20} aria-hidden="true" /></span>
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-semibold leading-snug text-slate-800">{m.title}</p>
          <p className="mt-0.5 truncate text-xs text-slate-500">{uploaded ? `${String(m.fileType).toUpperCase()} file` : m.fileUrl.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]}</p>
        </div>
      </div>
      <div className="flex divide-x divide-slate-200 border-t border-slate-200 bg-slate-50/70">
        {canView(m) && <button type="button" onClick={onView} aria-label={`View ${m.title}`} className={`${tileButton} text-teal-700 hover:bg-teal-50`}><FiEye size={15} aria-hidden="true" /> View</button>}
        {uploaded
          ? <a href={`${fileLink(m.fileUrl)}?download`} aria-label={`Download ${m.title}`} className={`${tileButton} text-slate-700 hover:bg-slate-100`}><FiDownload size={15} aria-hidden="true" /> Download</a>
          : <a href={m.fileUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${m.title}`} className={`${tileButton} text-slate-700 hover:bg-slate-100`}><FiExternalLink size={15} aria-hidden="true" /> Open link</a>}
      </div>
    </li>
  );
}

const Panel = ({ title, note, children }) => (
  <section className={`${box} overflow-hidden`}>
    <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
      <h2 className="text-[15px] font-bold text-slate-800">{title}</h2>
      {note && <span className="text-xs text-slate-500">{note}</span>}
    </header>
    <div className="p-4 sm:p-5">{children}</div>
  </section>
);

const Meta = ({ Icon, children }) => children ? <span className="inline-flex items-center gap-1.5"><Icon size={14} className="shrink-0 text-teal-700" aria-hidden="true" /> {children}</span> : null;

// One class folder, opened. Students and staff see the same: topics, files and notes with the recording beside them.
export default function FolderView({ folder: c, folders, base, batch, time, actions }) {
  const [part, setPart] = useState(0);
  const [open, setOpen] = useState(null);
  const recordings = recordingsOf(c);
  const playing = recordings[part] || recordings[0];
  const files = c.materials || [];
  const topics = (c.topic || "").split("\n").map((t) => t.trim()).filter(Boolean);
  const at = folders.findIndex((f) => f._id === c._id);
  const beside = [folders[at - 1], folders[at + 1]];
  const main = topics.length > 0 || files.length > 0 || c.notes;

  return (
    <div className="space-y-4">
      <Link href={base} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-teal-700"><FiArrowLeft size={15} aria-hidden="true" /> All classes</Link>

      <header className={`${box} flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center`}>
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <p className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg bg-[#0b7f79] text-white"><span className="text-[11px] font-medium leading-none text-teal-50">Class</span><span className="mt-1 text-2xl font-bold leading-none outfit">{c.number}</span></p>
          <div className="min-w-0">
            <h1 className="text-xl font-bold leading-snug text-slate-900 outfit sm:text-2xl">{c.name || `Class ${c.number}`}</h1>
            <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
              <Meta Icon={FiCalendar}>{dayText(c.date)}</Meta>
              <Meta Icon={FiClock}>{time}</Meta>
              <Meta Icon={FiUsers}>{batch}</Meta>
              <Meta Icon={FiMapPin}>{c.venue}</Meta>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          {c.meetingLink && <a href={c.meetingLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-[#EA580C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#C2410C]"><FiVideo size={15} aria-hidden="true" /> Join class</a>}
        </div>
      </header>

      {!main && !playing && <p className={`${box} px-4 py-14 text-center text-sm text-slate-500`}>Nothing is added to this class yet.</p>}

      <div className={`grid grid-cols-[minmax(0,1fr)] items-start gap-4 ${main && playing ? "lg:grid-cols-[minmax(0,1fr)_clamp(320px,28%,460px)]" : ""}`}>
        {main && (
          <div className="space-y-4">
            {topics.length > 0 && (
              <Panel title="Topics">
                <ol className={`grid gap-x-6 gap-y-3 ${topics.length > 1 ? "sm:grid-cols-2" : ""}`}>
                  {topics.map((t, i) => (
                    <li key={i} className="flex gap-3 text-[15px] leading-snug text-slate-700">
                      {topics.length > 1 && <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-teal-50 text-xs font-bold text-teal-700">{i + 1}</span>}
                      <span className="min-w-0 break-words pt-0.5">{t}</span>
                    </li>
                  ))}
                </ol>
              </Panel>
            )}
            {files.length > 0 && (
              <Panel title="Class materials" note={plural(files.length, "item")}>
                <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">{files.map((m, i) => <FileTile key={i} file={m} onView={() => setOpen(m)} />)}</ul>
              </Panel>
            )}
            {c.notes && <Panel title="Notes"><Written>{c.notes}</Written></Panel>}
          </div>
        )}
        {playing && (
          <div className="order-first w-full max-w-[460px] lg:order-none">
            <Panel title="Class recording" note={recordings.length > 1 && plural(recordings.length, "part")}>
              <div className="overflow-hidden rounded-lg bg-slate-900 [&_button.absolute]:scale-[0.65]"><Player key={playing.url + part} recording={playing} /></div>
              {recordings.length > 1 ? (
                <ul className="mt-3 space-y-1">
                  {recordings.map((r, i) => (
                    <li key={i}>
                      <button type="button" onClick={() => setPart(i)} aria-pressed={r === playing} className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${r === playing ? "bg-teal-50 font-semibold text-teal-800" : "text-slate-600 hover:bg-slate-50"}`}>
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${r === playing ? "bg-[#0b7f79] text-white" : "bg-slate-100 text-slate-500"}`}><FiPlay size={12} className="ml-0.5" aria-hidden="true" /></span>
                        <span className="min-w-0 flex-1 truncate">{r.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-3 text-sm font-semibold text-slate-700">{playing.title}</p>}
            </Panel>
          </div>
        )}
      </div>

      {(beside[0] || beside[1]) && (
        <nav aria-label="Other classes" className="grid grid-cols-2 gap-3">
          {beside.map((f, i) => f ? (
            <Link key={f._id} href={`${base}/${f._id}`} className={`${box} flex items-center gap-3 px-4 py-3 transition hover:border-teal-300 ${i ? "flex-row-reverse text-right" : ""}`}>
              {i ? <FiArrowRight className="shrink-0 text-slate-400" /> : <FiArrowLeft className="shrink-0 text-slate-400" />}
              <span className="min-w-0 flex-1"><span className="block text-xs text-slate-500">Class {f.number}</span><span className="block truncate text-sm font-semibold text-slate-700">{f.name || `Class ${f.number}`}</span></span>
            </Link>
          ) : <span key={i} />)}
        </nav>
      )}
      {open && <Viewer file={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
