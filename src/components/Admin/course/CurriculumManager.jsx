"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FiArrowDown, FiArrowUp, FiCheckCircle, FiEdit2, FiFileText, FiHelpCircle, FiLayers, FiLoader, FiPlay, FiPlus, FiTrash2, FiVideo } from "react-icons/fi";
import UploadInput from "@/components/Shared/UploadInput";
import { API, Button, ConfirmBox, Field, Modal, Segmented, Toggle, authHeaders, inputClass, minutesText, youtubeId } from "./adminUi";

const TYPES = [
  { value: "video", label: "Video" },
  { value: "text", label: "Text" },
  { value: "quiz", label: "Quiz" },
  { value: "assignment", label: "Assignment" },
];
const TYPE_ICON = { video: FiVideo, text: FiFileText, quiz: FiHelpCircle, assignment: FiCheckCircle };

const call = async (url, method, body) => {
  const res = await fetch(url, { method, headers: authHeaders(), body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) throw new Error(data.message || "Something went wrong");
  return data;
};

const idOf = (lesson) => lesson.moduleId?._id || lesson.moduleId;

export default function CurriculumManager({ courseId, toast }) {
  const [modules, setModules] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [closed, setClosed] = useState({});
  const [moduleBox, setModuleBox] = useState(null); // { module? }
  const [lessonBox, setLessonBox] = useState(null); // { moduleId, lesson? }
  const [removing, setRemoving] = useState(null); // { kind, item }
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [m, l] = await Promise.all([
        fetch(`${API}/modules/course/${courseId}`).then((r) => r.json()),
        fetch(`${API}/lessons/course/${courseId}`, { headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` } }).then((r) => r.json()),
      ]);
      setModules(m.data || []);
      setLessons(l.data || []);
    } catch {
      toast("Could not load the modules. Check the connection and refresh.", "error");
    } finally {
      setLoading(false);
    }
  }, [courseId, toast]);

  useEffect(() => { load(); }, [load]);

  const byModule = useMemo(() => {
    const map = {};
    lessons.forEach((l) => (map[idOf(l)] ||= []).push(l));
    Object.values(map).forEach((list) => list.sort((a, b) => a.order - b.order));
    return map;
  }, [lessons]);

  const totals = useMemo(() => {
    const seconds = lessons.reduce((sum, l) => sum + (l.videoDuration || 0), 0);
    return { lessons: lessons.length, seconds, drafts: lessons.filter((l) => !l.isPublished).length };
  }, [lessons]);

  // Swap the place of two neighbours
  const move = async (kind, list, index, step) => {
    const other = list[index + step];
    const item = list[index];
    if (!other) return;
    try {
      if (kind === "module") {
        await call(`${API}/modules/reorder/${courseId}`, "PATCH", {
          moduleOrders: [{ moduleId: item._id, order: other.order }, { moduleId: other._id, order: item.order }],
        });
      } else {
        await Promise.all([call(`${API}/lessons/${item._id}`, "PATCH", { order: other.order }), call(`${API}/lessons/${other._id}`, "PATCH", { order: item.order })]);
      }
      await load();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const confirmRemove = async () => {
    setBusy(true);
    try {
      await call(`${API}/${removing.kind === "module" ? "modules" : "lessons"}/${removing.item._id}`, "DELETE");
      toast(removing.kind === "module" ? "Module deleted" : "Lesson deleted");
      setRemoving(null);
      await load();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-24 text-slate-500">
        <FiLoader className="animate-spin text-[#41bfb8]" size={22} /> Loading modules…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Modules & lessons</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {modules.length} module{modules.length === 1 ? "" : "s"} · {totals.lessons} lesson{totals.lessons === 1 ? "" : "s"}
            {totals.seconds > 0 && ` · ${Math.round(totals.seconds / 60)} min of video`}
            {totals.drafts > 0 && <span className="font-semibold text-amber-600"> · {totals.drafts} not published</span>}
          </p>
        </div>
        <Button variant="teal" onClick={() => setModuleBox({})}><FiPlus /> Add module</Button>
      </div>

      {modules.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400"><FiLayers size={24} /></span>
          <h3 className="mt-4 text-base font-bold text-slate-800">No modules yet</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">A module is a chapter, like HTML or CSS. Add one, then put its lessons inside.</p>
          <Button variant="teal" className="mt-5" onClick={() => setModuleBox({})}><FiPlus /> Add the first module</Button>
        </div>
      ) : (
        <ol className="space-y-4">
          {modules.map((mod, mi) => {
            const list = byModule[mod._id] || [];
            const open = !closed[mod._id];
            return (
              <li key={mod._id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                  <button type="button" onClick={() => setClosed({ ...closed, [mod._id]: open })} aria-expanded={open} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left">
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#0b7f79] text-sm font-bold text-white">{mi + 1}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-bold text-slate-900">{mod.title}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        {mod.titleBn && <span>{mod.titleBn}</span>}
                        <span>{list.length} lesson{list.length === 1 ? "" : "s"}</span>
                        <span className={`rounded-full px-2 py-0.5 font-semibold ${mod.isPublished ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{mod.isPublished ? "Published" : "Draft"}</span>
                      </span>
                    </span>
                  </button>
                  <div className="flex flex-shrink-0 items-center">
                    <IconBtn label="Move up" disabled={mi === 0} onClick={() => move("module", modules, mi, -1)}><FiArrowUp /></IconBtn>
                    <IconBtn label="Move down" disabled={mi === modules.length - 1} onClick={() => move("module", modules, mi, 1)}><FiArrowDown /></IconBtn>
                    <IconBtn label="Edit module" onClick={() => setModuleBox({ module: mod })}><FiEdit2 /></IconBtn>
                    <IconBtn label="Delete module" danger onClick={() => setRemoving({ kind: "module", item: mod })}><FiTrash2 /></IconBtn>
                  </div>
                </div>

                {open && (
                  <div className="border-t border-slate-100 bg-slate-50/60">
                    {list.length === 0 ? (
                      <p className="px-5 py-6 text-center text-sm text-slate-400">No lessons in this module yet</p>
                    ) : (
                      <ul className="divide-y divide-slate-100">
                        {list.map((lesson, li) => {
                          const Icon = TYPE_ICON[lesson.type] || FiPlay;
                          return (
                            <li key={lesson._id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-xs font-bold text-slate-500">{li + 1}</span>
                              <Icon className="flex-shrink-0 text-slate-400" aria-hidden="true" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-slate-800">{lesson.title}</p>
                                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                                  <span className="capitalize">{lesson.type}</span>
                                  {lesson.videoDuration > 0 && <span>{minutesText(lesson.videoDuration)}</span>}
                                  {lesson.type === "video" && !lesson.videoUrl && <span className="font-semibold text-red-600">No video link</span>}
                                  {lesson.isFree && <span className="rounded-full bg-sky-100 px-2 py-0.5 font-semibold text-sky-700">Free preview</span>}
                                  {!lesson.isPublished && <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-700">Draft</span>}
                                </p>
                              </div>
                              <div className="flex flex-shrink-0 items-center">
                                <IconBtn label="Move up" disabled={li === 0} onClick={() => move("lesson", list, li, -1)}><FiArrowUp /></IconBtn>
                                <IconBtn label="Move down" disabled={li === list.length - 1} onClick={() => move("lesson", list, li, 1)}><FiArrowDown /></IconBtn>
                                <IconBtn label="Edit lesson" onClick={() => setLessonBox({ moduleId: mod._id, lesson })}><FiEdit2 /></IconBtn>
                                <IconBtn label="Delete lesson" danger onClick={() => setRemoving({ kind: "lesson", item: lesson })}><FiTrash2 /></IconBtn>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
                      <button type="button" onClick={() => setLessonBox({ moduleId: mod._id })} className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#0b7f79] hover:text-[#096a65]">
                        <FiPlus /> Add lesson to {mod.title}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {moduleBox && (
        <ModuleBox courseId={courseId} module={moduleBox.module} toast={toast} onClose={() => setModuleBox(null)} onSaved={() => { setModuleBox(null); load(); }} />
      )}
      {lessonBox && (
        <LessonBox moduleId={lessonBox.moduleId} lesson={lessonBox.lesson} toast={toast} onClose={() => setLessonBox(null)} onSaved={() => { setLessonBox(null); load(); }} />
      )}
      {removing && (
        <ConfirmBox
          title={removing.kind === "module" ? "Delete this module?" : "Delete this lesson?"}
          text={
            removing.kind === "module"
              ? `"${removing.item.title}" and all ${(byModule[removing.item._id] || []).length} lessons inside it will be removed from the course.`
              : `"${removing.item.title}" will be removed from the course.`
          }
          busy={busy}
          onConfirm={confirmRemove}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  );
}

const IconBtn = ({ label, danger, children, ...props }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    {...props}
    className={`cursor-pointer rounded-lg p-2 text-[15px] transition disabled:cursor-not-allowed disabled:opacity-25 ${danger ? "text-slate-400 hover:bg-red-50 hover:text-red-600" : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"}`}
  >
    {children}
  </button>
);

function ModuleBox({ courseId, module, toast, onClose, onSaved }) {
  const [form, setForm] = useState({ title: module?.title || "", titleBn: module?.titleBn || "", description: module?.description || "", isPublished: module?.isPublished ?? true });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const [uploading, setUploading] = useState(false);
  // An uploaded video tells its own length
  const readLength = (file) => {
    const el = document.createElement("video");
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      if (Number.isFinite(el.duration)) setForm((f) => ({ ...f, minutes: String(Math.round((el.duration / 60) * 100) / 100) }));
      URL.revokeObjectURL(el.src);
    };
    el.src = URL.createObjectURL(file);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Write the module name");
    setSaving(true);
    try {
      await call(module ? `${API}/modules/${module._id}` : `${API}/modules/create`, module ? "PATCH" : "POST", { ...form, title: form.title.trim(), courseId });
      toast(module ? "Module saved" : "Module added");
      onSaved();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal
      title={module ? "Edit module" : "Add module"}
      subtitle="A module is a chapter that holds lessons."
      onClose={onClose}
      footer={
        <>
          <Button variant="light" onClick={onClose}>Cancel</Button>
          <Button variant="teal" busy={saving} type="submit" form="module-form">{saving ? "Saving…" : module ? "Save module" : "Add module"}</Button>
        </>
      }
    >
      <form id="module-form" onSubmit={save} className="space-y-4">
        <Field label="Module name" required error={error}>
          <input autoFocus value={form.title} onChange={set("title")} className={inputClass} placeholder="e.g. HTML" />
        </Field>
        <Field label="Name in Bangla" hint="Optional">
          <input value={form.titleBn} onChange={set("titleBn")} className={inputClass} placeholder="যেমন: এইচটিএমএল" />
        </Field>
        <Field label="Short note" hint="Optional">
          <textarea value={form.description} onChange={set("description")} rows={2} className={inputClass} />
        </Field>
        <Toggle checked={form.isPublished} onChange={(isPublished) => setForm((f) => ({ ...f, isPublished }))} label="Published" hint="Students can see a published module." />
      </form>
    </Modal>
  );
}

function LessonBox({ moduleId, lesson, toast, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: lesson?.title || "",
    titleBn: lesson?.titleBn || "",
    description: lesson?.description || "",
    type: lesson?.type || "video",
    videoUrl: lesson?.videoUrl || "",
    minutes: lesson?.videoDuration ? String(Math.round((lesson.videoDuration / 60) * 10) / 10) : "",
    textContent: lesson?.textContent || "",
    isFree: lesson?.isFree ?? false,
    isPublished: lesson?.isPublished ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const [uploading, setUploading] = useState(false);
  // An uploaded video tells its own length
  const readLength = (file) => {
    const el = document.createElement("video");
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      if (Number.isFinite(el.duration)) setForm((f) => ({ ...f, minutes: String(Math.round((el.duration / 60) * 100) / 100) }));
      URL.revokeObjectURL(el.src);
    };
    el.src = URL.createObjectURL(file);
  };
  const video = youtubeId(form.videoUrl);

  const save = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = "Write the lesson name";
    if (form.type === "video" && !form.videoUrl.trim()) next.videoUrl = "Paste the video link";
    if (form.minutes && !(Number(form.minutes) > 0)) next.minutes = "Write the length in minutes, like 12.5";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const { minutes, ...rest } = form;
      await call(lesson ? `${API}/lessons/${lesson._id}` : `${API}/lessons/create`, lesson ? "PATCH" : "POST", {
        ...rest,
        title: form.title.trim(),
        videoUrl: form.type === "video" ? form.videoUrl.trim() : undefined,
        videoDuration: form.type === "video" && minutes ? Math.round(Number(minutes) * 60) : undefined,
        moduleId,
      });
      toast(lesson ? "Lesson saved" : "Lesson added");
      onSaved();
    } catch (err) {
      setErrors({ form: err.message });
      setSaving(false);
    }
  };

  return (
    <Modal
      title={lesson ? "Edit lesson" : "Add lesson"}
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button variant="light" onClick={onClose}>Cancel</Button>
          <Button variant="primary" busy={saving || uploading} type="submit" form="lesson-form">{uploading ? "Uploading…" : saving ? "Saving…" : lesson ? "Save lesson" : "Add lesson"}</Button>
        </>
      }
    >
      <form id="lesson-form" onSubmit={save} className="space-y-5">
        {errors.form && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{errors.form}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Lesson name" required error={errors.title}>
            <input autoFocus value={form.title} onChange={set("title")} className={inputClass} placeholder="e.g. HTML Tutorial Part 1" />
          </Field>
          <Field label="Name in Bangla" hint="Optional">
            <input value={form.titleBn} onChange={set("titleBn")} className={inputClass} />
          </Field>
        </div>

        <Field label="Lesson type">
          <Segmented label="Lesson type" value={form.type} onChange={(type) => setForm((f) => ({ ...f, type }))} options={TYPES} />
        </Field>

        {form.type === "video" && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
              <Field label="Video" required error={errors.videoUrl} hint="YouTube link, or upload MP4">
                <UploadInput kind="video" label="Video" value={form.videoUrl} onChange={(videoUrl) => setForm((f) => ({ ...f, videoUrl }))} onFile={readLength} onBusy={setUploading} placeholder="YouTube link, or upload" />
              </Field>
              <Field label="Length (minutes)" error={errors.minutes}>
                <input value={form.minutes} onChange={set("minutes")} inputMode="decimal" className={inputClass} placeholder="12.5" />
              </Field>
            </div>
            {video && (
              <div className="mt-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`https://i.ytimg.com/vi/${video}/mqdefault.jpg`} alt="" className="h-14 w-24 rounded-md object-cover ring-1 ring-slate-200" />
                <p className="text-xs font-medium text-emerald-700">YouTube video found. Students will watch it inside the course.</p>
              </div>
            )}
          </div>
        )}

        {form.type === "text" && (
          <Field label="Lesson text">
            <textarea value={form.textContent} onChange={set("textContent")} rows={7} className={inputClass} placeholder="Write the lesson here…" />
          </Field>
        )}

        <Field label="Short note" hint="Optional">
          <textarea value={form.description} onChange={set("description")} rows={2} className={inputClass} />
        </Field>

        <div className="grid gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
          <Toggle checked={form.isPublished} onChange={(isPublished) => setForm((f) => ({ ...f, isPublished }))} label="Published" hint="Turn off to keep it as a draft." />
          <Toggle checked={form.isFree} onChange={(isFree) => setForm((f) => ({ ...f, isFree }))} label="Free preview" hint="Anyone can watch it, without joining." />
        </div>
      </form>
    </Modal>
  );
}
