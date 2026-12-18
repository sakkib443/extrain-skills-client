"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import UploadInput from "@/components/Shared/UploadInput";
import { FiAlertCircle, FiArrowLeft, FiCheck, FiExternalLink, FiImage, FiLayers, FiLoader, FiPlus, FiSave, FiSettings, FiTrash2 } from "react-icons/fi";
import { API, Button, Field, Section, Segmented, Toggle, authHeaders, inputClass, useToast, youtubeId } from "./adminUi";
import CurriculumManager from "./CurriculumManager";

const text = (message) => z.string().trim().min(1, message);
const count = (message, min = 0) => z.coerce.number({ message }).min(min, message);

const schema = z.object({
  id: z.coerce.number().min(1, "Course number is missing"),
  title: text("Write the course name"),
  slug: text("Write the web address of the course").regex(/^[a-z0-9\u0980-\u09FF]+(-[a-z0-9\u0980-\u09FF]+)*$/, "Use small letters, numbers and dashes only"),
  tagline: z.string().optional(),
  category: text("Choose a category"),
  mentor: text("Choose a mentor"),
  type: z.enum(["Online", "Recorded", "Offline"]),
  courseKind: z.enum(["full", "short"]),
  status: z.enum(["draft", "published", "archived"]),
  image: z.string().trim().regex(/^(https?:\/\/|\/)\S+$/, "Paste a full picture link, or a path that starts with /"),
  previewVideo: z.string().optional().refine((url) => !url || youtubeId(url), "Paste a YouTube video link"),
  fee: text("Write the regular price, for example 5000৳"),
  offerPrice: z.string().optional(),
  durationMonth: count("Cannot be below 0"),
  lectures: count("Cannot be below 0"),
  totalExam: count("Cannot be below 0"),
  totalProject: count("Cannot be below 0"),
  courseStart: z.string().optional(),
  rating: z.coerce.number().min(0, "0 to 5").max(5, "0 to 5"),
  totalRating: count("Cannot be below 0"),
  totalStudentsEnroll: count("Cannot be below 0"),
  technology: z.string().optional(),
  courseOverview: text("Write a short overview"),
  details: text("Write the full details"),
  curriculum: z.array(z.object({ value: z.string() })),
  courseIncludes: z.array(z.object({ icon: z.string(), text: z.string() })),
  softwareYoullLearn: z.array(z.object({ value: z.string() })),
  jobPositions: z.array(z.object({ value: z.string() })),
  roadmap: z.array(z.object({ title: z.string(), text: z.string() })),
}).superRefine((data, ctx) => {
  // A recorded course counts its own lessons and time from the videos; the others need them written
  if (data.type === "Recorded") return;
  if (!(data.durationMonth >= 1)) ctx.addIssue({ code: "custom", path: ["durationMonth"], message: "At least 1 month" });
  if (!(data.lectures >= 1)) ctx.addIssue({ code: "custom", path: ["lectures"], message: "At least 1 lesson" });
});

const BLANK = {
  title: "", slug: "", tagline: "", category: "", mentor: "", type: "Recorded", courseKind: "full", status: "published",
  image: "", previewVideo: "", fee: "", offerPrice: "", durationMonth: 0, lectures: 0, totalExam: 0, totalProject: 0,
  courseStart: "Start anytime", rating: 5, totalRating: 0, totalStudentsEnroll: 0, technology: "", courseOverview: "", details: "",
  curriculum: [{ value: "" }], courseIncludes: [{ icon: "✅", text: "" }], softwareYoullLearn: [{ value: "" }], jobPositions: [{ value: "" }], roadmap: [],
};

const plain = (list) => (list || []).map((x) => x.value.trim()).filter(Boolean);
const wrap = (list) => (list?.length ? list : [""]).map((value) => ({ value }));

// Course from the API -> form values
const toForm = (course) => ({
  ...BLANK,
  ...course,
  courseKind: course.courseKind || "full",
  status: course.status || "published",
  category: course.category?._id || course.category || "",
  mentor: course.mentor?._id || course.mentor || "",
  tagline: course.tagline || "",
  previewVideo: course.previewVideo || "",
  offerPrice: course.offerPrice || "",
  curriculum: wrap(course.curriculum),
  softwareYoullLearn: wrap(course.softwareYoullLearn),
  jobPositions: wrap(course.jobPositions),
  courseIncludes: course.courseIncludes?.length ? course.courseIncludes.map(({ icon, text }) => ({ icon, text })) : BLANK.courseIncludes,
  roadmap: (course.roadmap || []).map(({ title, text }) => ({ title, text })),
});

// Form values -> what the API stores (empty rows are dropped)
const toApi = (data) => ({
  ...data,
  tagline: data.tagline?.trim() || undefined,
  previewVideo: data.previewVideo?.trim() || undefined,
  offerPrice: data.offerPrice?.trim() || "",
  curriculum: plain(data.curriculum),
  softwareYoullLearn: plain(data.softwareYoullLearn),
  jobPositions: plain(data.jobPositions),
  courseIncludes: data.courseIncludes.map((x) => ({ icon: x.icon.trim() || "✅", text: x.text.trim() })).filter((x) => x.text),
  roadmap: data.roadmap.map((x) => ({ title: x.title.trim(), text: x.text.trim() })).filter((x) => x.title && x.text),
});

const slugify = (value) =>
  value.toLowerCase().trim().replace(/[^a-z0-9\u0980-\u09FF]+/g, "-").replace(/^-+|-+$/g, "");

const taka = (value) => Number(String(value || "").replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/[^0-9]/g, "")) || 0;

const STATUS = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];
const STATUS_NOTE = {
  draft: "Hidden from the website. Only admins can see it.",
  published: "Visible on the website. Students can join.",
  archived: "Hidden from the website, kept for the record.",
};
const STATUS_DOT = { draft: "bg-amber-400", published: "bg-emerald-500", archived: "bg-slate-400" };

// A list where each row is one line of text
const LineList = ({ control, register, name, placeholder, addText, hint }) => {
  const rows = useFieldArray({ control, name });
  return (
    <div>
      {hint && <p className="mb-2 text-xs text-slate-500">{hint}</p>}
      <ul className="space-y-2">
        {rows.fields.map((row, i) => (
          <li key={row.id} className="flex items-center gap-2">
            <span className="w-5 flex-shrink-0 text-right text-xs font-semibold text-slate-400">{i + 1}</span>
            <input {...register(`${name}.${i}.value`)} className={inputClass} placeholder={placeholder} />
            <button type="button" onClick={() => rows.remove(i)} aria-label={`Remove row ${i + 1}`} className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
              <FiTrash2 />
            </button>
          </li>
        ))}
      </ul>
      <Button variant="light" className="mt-3 !px-3 !py-2 text-[13px]" onClick={() => rows.append({ value: "" })}>
        <FiPlus /> {addText}
      </Button>
    </div>
  );
};

const NAV = [
  ["basics", "Basics"],
  ["page", "Course page"],
  ["price", "Price"],
  ["facts", "Course facts"],
  ["about", "Description"],
  ["lists", "Lists"],
];

export default function CourseForm({ mode, course, categories, mentors, nextId, initialTab = "info" }) {
  const router = useRouter();
  const [toast, toastNode] = useToast();
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState(mode === "edit" && initialTab === "modules" ? "modules" : "info");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const isEdit = mode === "edit";

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: isEdit ? toForm(course) : { ...BLANK, id: nextId || undefined },
  });
  const { register, control, handleSubmit, watch, setValue, reset, formState: { errors, isDirty } } = form;

  // The next free number arrives after the page opens
  const idSet = useRef(false);
  useEffect(() => {
    if (!isEdit && nextId && !idSet.current) {
      idSet.current = true;
      setValue("id", nextId);
    }
  }, [isEdit, nextId, setValue]);

  const v = watch();
  const roadmap = useFieldArray({ control, name: "roadmap" });
  const includes = useFieldArray({ control, name: "courseIncludes" });

  // A new course gets its web address from its name until someone types one
  const titleField = register("title");

  const price = useMemo(() => {
    const regular = taka(v.fee);
    const offer = v.offerPrice?.trim() ? taka(v.offerPrice) : regular;
    return { regular, offer, free: !!v.fee && offer === 0, offered: !!v.offerPrice?.trim() && offer !== regular };
  }, [v.fee, v.offerPrice]);

  const ready = [
    ["Course name and web address", !!v.title && !!v.slug],
    ["Category and mentor", !!v.category && !!v.mentor],
    ["Course picture", !!v.image],
    ["Price", !!v.fee],
    ["Overview and details", !!v.courseOverview && !!v.details],
  ];

  const onInvalid = (errs) => {
    const first = Object.keys(errs)[0];
    toast(`Please fix ${Object.keys(errs).length} thing${Object.keys(errs).length > 1 ? "s" : ""} marked in red. Start with "${first}".`, "error");
    document.querySelector(`[name="${first}"]`)?.focus?.();
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const res = await fetch(isEdit ? `${API}/courses/${course._id}` : `${API}/courses/create-course`, {
        method: isEdit ? "PATCH" : "POST",
        headers: authHeaders(),
        body: JSON.stringify(toApi(data)),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.message || "The course could not be saved");
      if (isEdit) {
        toast("Course saved");
        reset(data);
      } else {
        const saved = result.data || result;
        toast("Course created. Now add its modules and lessons.");
        router.push(saved?._id ? `/dashboard/admin/course/edit/${saved._id}?tab=modules` : "/dashboard/admin/course");
      }
    } catch (err) {
      toast(err.message === "Failed to fetch" ? "Could not reach the server. Check the connection and try again." : err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const err = (name) => errors[name]?.message;
  const youtube = youtubeId(v.previewVideo);

  return (
    <div className="min-h-screen bg-slate-50">
      {toastNode}

      {/* Top bar */}
      <div className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <Link href="/dashboard/admin/course" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0b7f79]">
              <FiArrowLeft aria-hidden="true" /> All courses
            </Link>
            <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">{isEdit ? v.title || "Untitled course" : "Add a new course"}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 sm:inline-flex">
              <span className={`h-2 w-2 rounded-full ${STATUS_DOT[v.status]}`} /> {STATUS.find((s) => s.value === v.status)?.label}
            </span>
            {isEdit && v.status === "published" && (
              <Link href={`/courses/${course.slug || course.id}`} target="_blank" className="hidden items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0b7f79] md:inline-flex">
                View on website <FiExternalLink aria-hidden="true" />
              </Link>
            )}
            {tab === "info" && (
              <Button variant="primary" busy={saving} onClick={handleSubmit(onSubmit, onInvalid)}>
                {saving ? <FiLoader className="animate-spin" /> : <FiSave />} {saving ? "Saving…" : isEdit ? "Save changes" : "Create course"}
              </Button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="mx-auto flex max-w-7xl gap-1 px-4 sm:px-6 lg:px-8" role="tablist">
          {[
            ["info", "Course info", FiSettings, true],
            ["modules", "Modules & lessons", FiLayers, isEdit],
          ].map(([key, label, Icon, enabled]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              disabled={!enabled}
              title={enabled ? undefined : "Save the course first, then add its modules and lessons"}
              onClick={() => setTab(key)}
              className={`-mb-px inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                tab === key ? "border-[#EA580C] text-[#EA580C]" : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {tab === "modules" && isEdit ? (
          <CurriculumManager courseId={course._id} toast={toast} initiallyFree={price.free} />
        ) : (
          <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-6">
              {/* Basics */}
              <Section id="basics" title="Basics" text="Name, category and who teaches it.">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Course name" required error={err("title")} className="sm:col-span-2">
                    <input
                      {...titleField}
                      onChange={(e) => {
                        titleField.onChange(e);
                        if (!slugTouched) setValue("slug", slugify(e.target.value), { shouldValidate: !!v.slug });
                      }}
                      className={inputClass}
                      placeholder="HTML and CSS শর্ট কোর্স"
                    />
                  </Field>
                  <Field label="Web address" required hint="/courses/…" error={err("slug")}>
                    <input {...register("slug", { onChange: () => setSlugTouched(true) })} className={inputClass} placeholder="html-and-css-short-course" />
                  </Field>
                  <Field label="Sub heading" hint="Optional" error={err("tagline")}>
                    <input {...register("tagline")} className={inputClass} placeholder="One line shown under the course name" />
                  </Field>
                  <Field label="Category" required error={err("category")}>
                    <select {...register("category")} className={inputClass}>
                      <option value="">Choose a category</option>
                      {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </Field>
                  <Field label="Mentor" required error={err("mentor")}>
                    <select {...register("mentor")} className={inputClass}>
                      <option value="">Choose a mentor</option>
                      {mentors.map((m) => <option key={m._id} value={m._id}>{m.name}{m.designation ? ` · ${m.designation}` : ""}</option>)}
                    </select>
                  </Field>
                  <Field label="Course kind">
                    <Controller control={control} name="courseKind" render={({ field }) => (
                      <Segmented label="Course kind" value={field.value} onChange={field.onChange} options={[{ value: "full", label: "Full Course" }, { value: "short", label: "Short Course" }]} />
                    )} />
                  </Field>
                  <Field label="How it is taught">
                    <Controller control={control} name="type" render={({ field }) => (
                      <Segmented label="How it is taught" value={field.value} onChange={field.onChange} options={[{ value: "Online", label: "Live" }, { value: "Recorded", label: "Recorded" }, { value: "Offline", label: "Offline" }]} />
                    )} />
                  </Field>
                </div>
              </Section>

              {/* Course page */}
              <Section id="page" title="Course page" text="The picture and video people see first.">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Course picture" required error={err("image")} hint="Landscape, about 1280×800" className="sm:col-span-2">
                    <UploadInput label="Course picture" value={v.image} onChange={(url) => setValue("image", url.trim(), { shouldDirty: true, shouldValidate: true })} />
                  </Field>
                  <Field label="Intro video (YouTube)" hint="Optional" error={err("previewVideo")} className="sm:col-span-2">
                    <input {...register("previewVideo")} className={inputClass} placeholder="https://www.youtube.com/watch?v=…" />
                    {youtube && <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-emerald-700"><FiCheck /> Video found</p>}
                  </Field>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">Step by step process</h3>
                      <p className="text-xs text-slate-500">Optional. Shows how the course works, one step per row.</p>
                    </div>
                    <Button variant="light" className="!px-3 !py-2 text-[13px]" onClick={() => roadmap.append({ title: "", text: "" })}><FiPlus /> Add step</Button>
                  </div>
                  {roadmap.fields.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 py-5 text-center text-sm text-slate-400">No steps yet</p>}
                  <ul className="space-y-3">
                    {roadmap.fields.map((row, i) => (
                      <li key={row.id} className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
                        <span className="mt-2 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#0b7f79] text-xs font-bold text-white">{i + 1}</span>
                        <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_2fr]">
                          <input {...register(`roadmap.${i}.title`)} className={inputClass} placeholder="Step title" />
                          <input {...register(`roadmap.${i}.text`)} className={inputClass} placeholder="What the student does in this step" />
                        </div>
                        <button type="button" onClick={() => roadmap.remove(i)} aria-label={`Remove step ${i + 1}`} className="cursor-pointer self-start rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><FiTrash2 /></button>
                      </li>
                    ))}
                  </ul>
                </div>
              </Section>

              {/* Price */}
              <Section id="price" title="Price" text="For a free course, write Free (or 0) in the offer price. The regular price shows struck through.">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Regular price" required error={err("fee")}>
                    <input {...register("fee")} className={inputClass} placeholder="999৳" />
                  </Field>
                  <Field label="Offer price" hint="What students pay. Leave empty for no offer" error={err("offerPrice")}>
                    <input {...register("offerPrice")} className={inputClass} placeholder="399৳  or  Free" />
                  </Field>
                </div>
                {v.fee && (
                  <p className="mt-4 flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    Students will see:
                    <strong className="text-base text-[#EA580C]">{price.free ? "Free" : `${price.offer.toLocaleString("en-US")}৳`}</strong>
                    {price.offered && <span className="text-slate-400 line-through">{price.regular.toLocaleString("en-US")}৳</span>}
                    {price.free && <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">No payment needed to join</span>}
                  </p>
                )}
              </Section>

              {/* Facts */}
              <Section id="facts" title="Course facts" text={v.type === "Recorded" ? "Lessons and total time are counted from the videos you add, so there is nothing to fill in here." : "The numbers shown on the course card and page."}>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {v.type !== "Recorded" && (
                    <>
                      <Field label="Duration (months)" required error={err("durationMonth")}><input type="number" min="1" {...register("durationMonth")} className={inputClass} /></Field>
                      <Field label="Lessons" required error={err("lectures")}><input type="number" min="1" {...register("lectures")} className={inputClass} /></Field>
                    </>
                  )}
                  <Field label="Exams" hint="Optional" error={err("totalExam")}><input type="number" min="0" {...register("totalExam")} className={inputClass} /></Field>
                  <Field label="Projects" hint="Optional" error={err("totalProject")}><input type="number" min="0" {...register("totalProject")} className={inputClass} /></Field>
                  {v.type !== "Recorded" && (
                    <Field label="Starts" hint="Optional" error={err("courseStart")} className="sm:col-span-2"><input {...register("courseStart")} className={inputClass} placeholder="Start anytime  or  1 January 2027" /></Field>
                  )}
                </div>
              </Section>

              {/* About */}
              <Section id="about" title="Description" text="What the course is about, in the student's language.">
                <div className="space-y-5">
                  <Field label="Tools and technology" hint="Optional" error={err("technology")}><input {...register("technology")} className={inputClass} placeholder="HTML, CSS, VS Code" /></Field>
                  <Field label="Short overview" required error={err("courseOverview")}><textarea {...register("courseOverview")} rows={3} className={inputClass} /></Field>
                  <Field label="Full details" required error={err("details")}><textarea {...register("details")} rows={6} className={inputClass} /></Field>
                </div>
              </Section>

              {/* Lists */}
              <Section id="lists" title="Lists on the course page" text="Short lines. Empty rows are ignored when you save.">
                <div className="grid gap-8 lg:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-sm font-bold text-slate-800">What students will learn</h3>
                    <LineList control={control} register={register} name="curriculum" placeholder="e.g. What is HTML" addText="Add topic" />
                  </div>
                  <details className="group lg:col-span-2 rounded-lg border border-slate-200 px-4 py-3 [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex cursor-pointer items-center justify-between text-sm font-bold text-slate-800">More lists (optional)<span className="text-xs font-medium text-slate-400 group-open:hidden">Tools and job roles</span></summary>
                    <div className="mt-4 grid gap-8 lg:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-sm font-bold text-slate-800">Tools and software</h3>
                    <LineList control={control} register={register} name="softwareYoullLearn" placeholder="e.g. VS Code" addText="Add tool" />
                  </div>
                  <div>
                    <h3 className="mb-2 text-sm font-bold text-slate-800">Job roles after the course</h3>
                    <LineList control={control} register={register} name="jobPositions" placeholder="e.g. Web Developer" addText="Add role" />
                  </div>
                    </div>
                  </details>
                  <div>
                    <h3 className="mb-2 text-sm font-bold text-slate-800">What is included</h3>
                    <ul className="space-y-2">
                      {includes.fields.map((row, i) => (
                        <li key={row.id} className="flex items-center gap-2">
                          <input {...register(`courseIncludes.${i}.icon`)} aria-label="Icon" className={`${inputClass} !w-14 flex-shrink-0 text-center`} placeholder="✅" />
                          <input {...register(`courseIncludes.${i}.text`)} className={inputClass} placeholder="e.g. Certificate of completion" />
                          <button type="button" onClick={() => includes.remove(i)} aria-label={`Remove row ${i + 1}`} className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><FiTrash2 /></button>
                        </li>
                      ))}
                    </ul>
                    <Button variant="light" className="mt-3 !px-3 !py-2 text-[13px]" onClick={() => includes.append({ icon: "✅", text: "" })}><FiPlus /> Add item</Button>
                  </div>
                </div>
              </Section>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5 xl:sticky xl:top-36 xl:self-start">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-3 text-sm font-bold text-slate-800">Status</h2>
                <Controller control={control} name="status" render={({ field }) => (
                  <Segmented label="Status" value={field.value} onChange={field.onChange} options={STATUS} />
                )} />
                <p className="mt-2.5 text-xs text-slate-500">{STATUS_NOTE[v.status]}</p>
                <Button variant="primary" type="submit" busy={saving} className="mt-4 w-full">
                  {saving ? <FiLoader className="animate-spin" /> : <FiSave />} {saving ? "Saving…" : isEdit ? "Save changes" : "Create course"}
                </Button>
                {isEdit && isDirty && <p className="mt-2 text-center text-xs font-medium text-amber-600">You have unsaved changes</p>}
                {isEdit && <p className="mt-3 text-center text-xs text-slate-400">Course number {v.id}</p>}
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="relative aspect-[16/10] bg-slate-100">
                  {/^(https?:\/\/|\/)\S+$/.test(v.image || "") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={v.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-1 text-slate-400"><FiImage size={26} /><span className="text-xs">Picture preview</span></div>
                  )}
                  {v.courseKind === "short" && <span className="absolute bottom-2 right-2 rounded-md bg-[#0b7f79] px-2 py-1 text-[11px] font-bold text-white">Short Course</span>}
                </div>
                <div className="p-4">
                  <p className="line-clamp-2 text-sm font-bold text-slate-800">{v.title || "Course name"}</p>
                  <p className="mt-1 text-sm font-bold text-[#EA580C]">{v.fee ? (price.free ? "Free" : `${price.offer.toLocaleString("en-US")}৳`) : "—"}</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-3 text-sm font-bold text-slate-800">Before you publish</h2>
                <ul className="space-y-2">
                  {ready.map(([label, ok]) => (
                    <li key={label} className={`flex items-center gap-2 text-[13px] ${ok ? "text-slate-700" : "text-slate-400"}`}>
                      <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${ok ? "bg-emerald-500 text-white" : "border border-slate-300"}`}>{ok && <FiCheck />}</span>
                      {label}
                    </li>
                  ))}
                </ul>
                {Object.keys(errors).length > 0 && (
                  <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700"><FiAlertCircle className="mt-0.5 flex-shrink-0" /> {Object.keys(errors).length} field{Object.keys(errors).length > 1 ? "s need" : " needs"} a fix</p>
                )}
              </div>

              <nav aria-label="Jump to" className="hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm xl:block">
                {NAV.map(([id, label]) => (
                  <a key={id} href={`#${id}`} className="block rounded-lg px-3 py-1.5 text-[13px] font-medium text-slate-600 hover:bg-slate-50 hover:text-[#0b7f79]">{label}</a>
                ))}
              </nav>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
